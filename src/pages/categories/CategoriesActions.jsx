import { useEffect, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { DialogClose } from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FileImage, Loader2, Trash } from "lucide-react";
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/components/ui/use-toast";

import { storage, db } from "@/config/firebase";
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { addDoc, collection, deleteDoc, doc, getDocs, query, serverTimestamp, updateDoc, where } from "firebase/firestore";


const CategoriesActions = ({ message, category, setCategories, setTotalCategories, totalCategories, currentPage, setCurrentPage, totalPages }) => {
    const [dialogOpen, setDialogOpen] = useState(false);

    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [categoryName, setCategoryName] = useState('');
    const [errors, setErrors] = useState({});

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(null);

    const categoriesCollectionRef = collection(db, 'categories');
    const { toast } = useToast()



    useEffect(() => {
        if (category) {
            setSelectedPhoto(category.cat_image);
            setCategoryName(category.cat_name)
        }
    }, [])

    const handleImageChange = (e) => {
        let file = e.target.files[0]
        if (file) setSelectedPhoto(file)
        else setSelectedPhoto(null)
    }

    const createCategory = async () => {
        if (!(await checkDuplicate())) {
            const fileName = new Date().getTime() + selectedPhoto.name
            const storageRef = ref(storage, `category_images/${fileName}`);
            const uploadTask = uploadBytesResumable(storageRef, selectedPhoto)

            uploadTask.on("state_changed", (snapshot) => {
                // Progress updates
                const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
                setUploadProgress(progress);
            }, (error) => {
                // Error handling
                console.error('Error uploading image:', error);
                setErrors({ uploadError: "Error uploading image" })
                setIsSubmitting(false);
            }, async () => {
                // Upload completed successfully
                try {
                    const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                    // Create category in Firestore
                    const docRef = await addDoc(categoriesCollectionRef, {
                        cat_name: categoryName,
                        cat_image: downloadURL,
                        nb_services: 0,
                        created_at : serverTimestamp()
                    });

                    // Get the ID of the created document
                    const docId = docRef.id;
                    // Prepare data for cache update
                    const newCategoryData = {
                        id: docId,
                        cat_name: categoryName,
                        cat_image: downloadURL,
                        nb_services: 0
                    };

                    // Retrieve existing cached data
                    const cachedData = localStorage.getItem('categoriesDataPage1');
                    let cachedDataArray = [];
                    if (cachedData) {
                        cachedDataArray = JSON.parse(cachedData).data;
                    }

                    // Prepend the new category data to the existing cached data
                    const updatedCachedData = {
                        timestamp: Date.now(),
                        data: [newCategoryData, ...cachedDataArray] // Insert at the beginning
                    };

                    // Update the cache with the combined data
                    localStorage.setItem('categoriesDataPage1', JSON.stringify(updatedCachedData));
                    setCategories(updatedCachedData.data);
                    setTotalCategories(totalCategories + 1);
                    setCurrentPage(1)

                    // Reset form fields and states
                    resetFormFields();
                    toast({ title: "Category created successfully." })
                    setDialogOpen(false)
                } catch (error) {
                    console.error('Error creating category:', error);
                    setErrors({ categoryError: "Error creating category" });
                    setIsSubmitting(false);
                    toast({ title: "Error creating category.", variant: "destructive" })
                } finally {
                    setIsSubmitting(false);
                    setUploadProgress(null);
                }
            }
            )
        }
    }

    const updateCategorydata = async (downloadURL) => {
        try {
            // Update the category in Firestore
            const categoryDocRef = doc(categoriesCollectionRef, category.id);
            await updateDoc(categoryDocRef, {
                cat_name: categoryName,
                cat_image: downloadURL,
            });

            // Update the category in the cache
            const cachedData = localStorage.getItem(`categoriesDataPage${currentPage}`);
            let cachedDataArray = [];
            if (cachedData) {
                cachedDataArray = JSON.parse(cachedData).data;
                const updatedIndex = cachedDataArray.findIndex((cachedCategory) => cachedCategory.id === category.id);
                if (updatedIndex !== -1) {
                    cachedDataArray[updatedIndex] = {
                        id: category.id,
                        cat_name: categoryName,
                        cat_image: downloadURL,
                        nb_services: category.nb_services
                    };
                }
                localStorage.setItem(`categoriesDataPage${currentPage}`, JSON.stringify({ timestamp: Date.now(), data: cachedDataArray }));
                setCategories(cachedDataArray);
            }
            toast({ title: "Category updated successfully." })
        } catch (error) {
            console.error('Error updating category:', error);
            setErrors({ categoryError: "Error updating category" });
            toast({ variant: "destructive", title: "Error updating category." })
            setIsSubmitting(false);
        } finally {
            setIsSubmitting(false);
            setUploadProgress(null);
        }
    }

    const updateCategory = async () => {
        if (!(await checkDuplicate())) {
            let downloadURL = category.cat_image;

            // Handle image upload if selectedPhoto is a File
            if (selectedPhoto instanceof File) {
                const fileName = new Date().getTime() + selectedPhoto.name;
                const storageRef = ref(storage, `category_images/${fileName}`);
                const uploadTaskSnapshot = uploadBytesResumable(storageRef, selectedPhoto);


                uploadTaskSnapshot.on("state_changed", (snapshot) => {
                    // Progress updates
                    const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
                    setUploadProgress(progress);
                }, (error) => {
                    // Error handling
                    console.error('Error uploading image:', error);
                    setErrors({ uploadError: "Error uploading image" })
                    setIsSubmitting(false);
                }, async () => {
                    // Delete previous image from storage
                    const desertRef = ref(storage, category.cat_image);
                    await deleteObject(desertRef);

                    // Get download URL of the newly uploaded image
                    downloadURL = await getDownloadURL(uploadTaskSnapshot.snapshot.ref);

                    await updateCategorydata(downloadURL)
                })
            } else {
                await updateCategorydata(downloadURL)
            }
        }
    }


    const handleFormSubmit = async (e) => {
        e.preventDefault();
        if (!selectedPhoto || !categoryName.trim()) {
            setErrors({
                photoError: !selectedPhoto && "Please select a category image.",
                categoryName: !categoryName.trim() && "Please enter category title.",
            });
            return;
        }

        setIsSubmitting(true);
        setErrors({});

        if (category) {
            await updateCategory()
        } else {
            await createCategory()
        }
    };

    const resetFormFields = () => {
        setSelectedPhoto(null);
        setCategoryName('');
    };


    // Function to delete a category and its image
    const deleteCategory = async () => {
        try {
            setIsSubmitting(true);
            // // Step 1: Delete category document from Firestore collection
            const categoryDocRef = doc(categoriesCollectionRef, category.id);
            await deleteDoc(categoryDocRef);
            setTotalCategories(totalCategories - 1);

            // // Step 2: Delete image from Firebase Storage
            const desertRef = ref(storage, category.cat_image);
            deleteObject(desertRef);

            // Step 3: Update the cache
            const cachedData = JSON.parse(localStorage.getItem(`categoriesDataPage${currentPage}`));
            if (cachedData && cachedData.data) {
                // Find index of the category in cached data
                const index = cachedData.data.findIndex(item => item.id === category.id);
                if (index !== -1) {
                    // Remove the category from the array
                    cachedData.data.splice(index, 1);
                    // // Update the cache
                    localStorage.setItem(`categoriesDataPage${currentPage}`, JSON.stringify(cachedData));
                    setCategories(cachedData.data);
                }
            }

            toast({ title: "Category deleted successfully." })
        } catch (error) {
            toast({ variant: "destructive", title: "Error deleting category." })
            console.error('Error deleting category:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const checkDuplicate = async () => {
        let isDuplicate = false;
        for (let page = 1; totalPages >= page; page++) {
            const cachedData = localStorage.getItem(`categoriesDataPage${page}`);
            if (!cachedData) {
                break;
            }
            const cachedCategories = JSON.parse(cachedData).data;
            const existingCategory = cachedCategories.find(category => category.cat_name.trim().toLowerCase() === categoryName.trim().toLowerCase());
            if (existingCategory) {
                setErrors({
                    DuplicateError: "Category with the same name already exists",
                });
                isDuplicate = true;
                setIsSubmitting(false);
                setUploadProgress(null);
                break;
            }
        }

        if (!isDuplicate) {
            // Check if a category with the same name already exists in Firestore
            // probleme here is that firebase is case sensitive, if categoryName "test" and in fireStore there is a category named "Test" it will not find it
            // the solution is to create a new field in the category collection named cat_name_normalized so that evey name is lowercased and every space is removed
            const querySnapshot = await getDocs(query(categoriesCollectionRef, where('cat_name', '==', categoryName)));
            if (!querySnapshot.empty) {
                setErrors({
                    DuplicateError: "Category with the same name already exists",
                });
                isDuplicate = true;
                setIsSubmitting(false);
                setUploadProgress(null);
            }
        }
        return isDuplicate;
    }

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
                {message}
            </DialogTrigger>
            <DialogContent className="">
                <DialogHeader className="mb-3">
                    <DialogTitle className="flex items-center">{category ? "Update Category" : "Add New Category"} </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleFormSubmit} className="grid gap-4">
                    <div className="flex flex-col items-center mb-4">
                        <input type="file" id="photo" accept="image/*" className="hidden" onChange={(e) => handleImageChange(e)} />
                        <Label htmlFor="photo" className="cursor-pointer">
                            <div className={`bg-gray-200 w-64 h-40 flex justify-center items-center rounded-xl ${errors.photoError && "border-2 border-destructive"}`}>
                                {selectedPhoto ? (
                                    <img src={selectedPhoto instanceof File ? URL.createObjectURL(selectedPhoto) : selectedPhoto} alt="Selected" className="w-64 h-40" />
                                ) : (
                                    <FileImage className="h-10 w-10 text-muted-foreground" />
                                )}
                            </div>
                        </Label>
                        {errors.photoError ? <span className="text-destructive">{errors.photoError}</span> : ""}
                    </div>
                    <div className="w-full relative mb-4">
                        <Label htmlFor="name" className="absolute -top-1.5 left-3 bg-card">Category Name</Label>
                        <Input type="text" id="name" placeholder="name" className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0 ${errors.categoryName && "border-destructive"}`}
                            value={categoryName} onChange={(e) => setCategoryName(e.target.value)} />
                        {errors.categoryName && <span className="text-destructive">{errors.categoryName}</span>}

                    </div>

                    {isSubmitting && (
                        <Progress value={uploadProgress} />
                    )}

                    {errors.uploadError && <span className="text-destructive">{errors.uploadError}</span>}
                    {errors.categoryError && <span className="text-destructive">{errors.categoryError}</span>}
                    {errors.DuplicateError && <span className="text-destructive">{errors.DuplicateError}</span>}


                    <DialogFooter className="flex-col sm:justify-between">
                        {category !== null && category !== undefined && category.nb_services === 0 &&
                            <Button size="icon" variant="destructive" className="w-full mb-4 sm:mb-0" type="button" disabled={isSubmitting} onClick={() => deleteCategory()}>
                                <Trash /> {isSubmitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            </Button>
                        }
                        <Button className="w-full mb-4 sm:mb-0" type="submit" disabled={isSubmitting} >Save {isSubmitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />} </Button>
                        <DialogClose asChild>
                            <Button type="button" variant="secondary" className="w-full">
                                Close
                            </Button>
                        </DialogClose>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog >
    );
}

export default CategoriesActions;