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
import { Checkbox } from "@/components/ui/checkbox"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

import { storage, db } from "@/config/firebase";
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { addDoc, collection, deleteDoc, doc, getDocs, increment, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { fetchAllData, isCacheExpired } from "@/utils/firestoreUtils";

const SERVICES_LOCAL_STORAGE_KEY_PREFIX = 'servicesDataPage';
const SERVICES_CACHE_EXPIRATION_TIME = 60 * 60 * 1000;


const ServicesActions = ({ message, service, setServices, setTotalServices, totalServices, currentPage, setCurrentPage, totalPages }) => {
    const [dialogOpen, setDialogOpen] = useState(false);

    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [serviceName, setServiceName] = useState('');
    const [servicePrice, setServicePrice] = useState('');
    const [serviceCategory, setServiceCategory] = useState('');
    const [QuoteOnSite, setQuoteOnSite] = useState(false);
    const [errors, setErrors] = useState({});

    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(null);

    const servicesCollectionRef = collection(db, 'services');
    const categoriesCollectionRef = collection(db, 'categories');
    const { toast } = useToast()



    useEffect(() => {
        if (dialogOpen) {
            if (service) {
                setSelectedPhoto(service.service_image);
                setServiceName(service.service_name);
                setServicePrice(service.service_price);
                setServiceCategory(service.service_cat);
                if (!service.service_price)
                    setQuoteOnSite(true)
            }
            // Check if category data is available in local storage
            const cachedServices = localStorage.getItem(`${SERVICES_LOCAL_STORAGE_KEY_PREFIX}categories`);
            if (cachedServices && JSON.parse(cachedServices).data.length && !isCacheExpired(JSON.parse(cachedServices), SERVICES_CACHE_EXPIRATION_TIME)) {
                setCategories(JSON.parse(cachedServices).data);
                setLoading(false);
            } else {
                // this is a function to fetch data from firestore
                // it's a utility function reusable in many files
                // make sure to put the parametres in order
                fetchAllData(categoriesCollectionRef, setCategories, `${SERVICES_LOCAL_STORAGE_KEY_PREFIX}categories`, setLoading)
            }
        }
    }, [dialogOpen])

    const handleImageChange = (e) => {
        let file = e.target.files[0]
        if (file) setSelectedPhoto(file)
        else setSelectedPhoto(null)
    }

    const createService = async () => {
        if (!(await checkDuplicate())) {
            const fileName = new Date().getTime() + selectedPhoto.name
            const storageRef = ref(storage, `service_images/${fileName}`);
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
                    // Create service in Firestore
                    const docRef = await addDoc(servicesCollectionRef, {
                        service_name: serviceName,
                        service_image: downloadURL,
                        price: servicePrice,
                        most_requested: false,
                        categorie_name: serviceCategory,
                        created_at: serverTimestamp()
                    });

                    // Get the ID of the created document
                    const docId = docRef.id;
                    // Prepare data for cache update
                    const newServiceData = {
                        id: docId,
                        service_name: serviceName,
                        service_image: downloadURL,
                        price: servicePrice,
                        most_requested: false,
                        categorie_name: serviceCategory
                    };

                    // Retrieve existing cached data
                    const cachedData = localStorage.getItem('servicesDataPage1');
                    let cachedDataArray = [];
                    if (cachedData) {
                        cachedDataArray = JSON.parse(cachedData).data;
                    }

                    // Prepend the new service data to the existing cached data
                    const updatedCachedData = {
                        timestamp: Date.now(),
                        data: [newServiceData, ...cachedDataArray] // Insert at the beginning
                    };

                    // Update the cache with the combined data
                    localStorage.setItem('servicesDataPage1', JSON.stringify(updatedCachedData));
                    setServices(updatedCachedData.data);
                    setTotalServices(totalServices + 1);
                    setCurrentPage(1)

                    updateCategoryData(serviceCategory, true)


                    // Reset form fields and states
                    resetFormFields();
                    toast({ title: "Service created successfully." })
                    setDialogOpen(false)
                } catch (error) {
                    console.error('Error creating service:', error);
                    setErrors({ serviceError: "Error creating service" });
                    setIsSubmitting(false);
                    toast({ title: "Error creating service.", variant: "destructive" })
                } finally {
                    setIsSubmitting(false);
                    setUploadProgress(null);
                }
            }
            )
        }
    }

    const updateServicedata = async (downloadURL) => {
        try {
            // Update the service in Firestore
            const serviceDocRef = doc(servicesCollectionRef, service.id);
            await updateDoc(serviceDocRef, {
                service_name: serviceName,
                service_image: downloadURL,
                price: servicePrice,
                categorie_name: serviceCategory
            });

            // Update the service in the cache
            const cachedData = localStorage.getItem(`servicesDataPage${currentPage}`);
            let cachedDataArray = [];
            if (cachedData) {
                cachedDataArray = JSON.parse(cachedData).data;
                const updatedIndex = cachedDataArray.findIndex((cachedService) => cachedService.id === service.id);
                if (updatedIndex !== -1) {
                    cachedDataArray[updatedIndex] = {
                        id: service.id,
                        service_name: serviceName,
                        service_image: downloadURL,
                        price: servicePrice,
                        categorie_name: serviceCategory,
                        most_requested: service.service_most_requested
                    };
                }
                localStorage.setItem(`servicesDataPage${currentPage}`, JSON.stringify({ timestamp: Date.now(), data: cachedDataArray }));
                setServices(cachedDataArray);
            }
            await updateCategoryData(serviceCategory, true, service.service_cat);
            toast({ title: "service updated successfully." })
        } catch (error) {
            console.error('Error updating service:', error);
            setErrors({ serviceError: "Error updating service" });
            toast({ variant: "destructive", title: "Error updating service." })
            setIsSubmitting(false);
        } finally {
            setIsSubmitting(false);
            setUploadProgress(null);
        }
    }

    const updateService = async () => {
        if (!(await checkDuplicate())) {
            let downloadURL = service.service_image;

            // Handle image upload if selectedPhoto is a File
            if (selectedPhoto instanceof File) {
                const fileName = new Date().getTime() + selectedPhoto.name;
                const storageRef = ref(storage, `service_images/${fileName}`);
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
                    const desertRef = ref(storage, service.service_image);
                    await deleteObject(desertRef);

                    // Get download URL of the newly uploaded image
                    downloadURL = await getDownloadURL(uploadTaskSnapshot.snapshot.ref);

                    await updateServicedata(downloadURL)
                })
            } else {
                await updateServicedata(downloadURL)
            }
        }
    }


    const handleFormSubmit = async (e) => {
        e.preventDefault();
        if (!selectedPhoto || !serviceName.trim() || !serviceCategory.trim() || (!QuoteOnSite && !servicePrice.trim())) {
            setErrors({
                photoError: !selectedPhoto && "Please select a service image.",
                serviceName: !serviceName.trim() && "Please enter service title.",
                serviceCat: !serviceCategory.trim() && "Please select a category for the service.",
                servicePrice: !QuoteOnSite && !servicePrice.trim() && "Please enter service Price."
            });
            return;
        }

        setIsSubmitting(true);
        setErrors({});

        if (service) {
            await updateService()
        } else {
            await createService()
        }
    };

    const resetFormFields = () => {
        setSelectedPhoto(null);
        setServiceName("");
        setServicePrice("");
        setServiceCategory("");
    };


    // Function to delete a service and its image
    const deleteService = async () => {
        try {
            setIsSubmitting(true);
            // // Step 1: Delete service document from Firestore collection
            const serviceDocRef = doc(servicesCollectionRef, service.id);
            updateCategoryData(service.service_cat, false)
            await deleteDoc(serviceDocRef);
            setTotalServices(totalServices - 1);

            // // Step 2: Delete image from Firebase Storage
            const desertRef = ref(storage, service.service_image);
            deleteObject(desertRef);

            // Step 3: Update the cache
            const cachedData = JSON.parse(localStorage.getItem(`servicesDataPage${currentPage}`));
            if (cachedData && cachedData.data) {
                // Find index of the service in cached data
                const index = cachedData.data.findIndex(item => item.id === service.id);
                if (index !== -1) {
                    // Remove the service from the array
                    cachedData.data.splice(index, 1);
                    // // Update the cache
                    localStorage.setItem(`servicesDataPage${currentPage}`, JSON.stringify(cachedData));
                    setServices(cachedData.data);
                }
            }

            toast({ title: "Service deleted successfully." })
        } catch (error) {
            toast({ variant: "destructive", title: "Error deleting service." })
            console.error('Error deleting service:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const checkDuplicate = async () => {
        if (service && (serviceName.trim() === service.service_name.trim()))
            return false;
        let isDuplicate = false;
        for (let page = 1; totalPages >= page; page++) {
            const cachedData = localStorage.getItem(`servicesDataPage${page}`);
            if (!cachedData) {
                break;
            }
            const cachedServices = JSON.parse(cachedData).data;
            const existingService = cachedServices.find(service => service.service_name.trim().toLowerCase() === serviceName.trim().toLowerCase());
            if (existingService) {
                setErrors({
                    DuplicateError: "Service with the same name already exists",
                });
                isDuplicate = true;
                setIsSubmitting(false);
                setUploadProgress(null);
                break;
            }
        }

        if (!isDuplicate) {
            // Check if a service with the same name already exists in Firestore
            // probleme here is that firebase is case sensitive, if serviceName "test" and in fireStore there is a service named "Test" it will not find it
            // the solution is to create a new field in the service collection named cat_name_normalized so that evey name is lowercased and every space is removed
            const querySnapshot = await getDocs(query(servicesCollectionRef, where('service_name', '==', serviceName)));
            if (!querySnapshot.empty) {
                setErrors({
                    DuplicateError: "Service with the same name already exists",
                });
                isDuplicate = true;
                setIsSubmitting(false);
                setUploadProgress(null);
            }
        }
        return isDuplicate;
    }

    const updateCategoryData = async (categoryName, addOne, oldCategoryName = null) => {
        try {
            let queryRef = query(categoriesCollectionRef, where('cat_name', '==', categoryName));
            const categorySnapshot = await getDocs(queryRef);
            if (!categorySnapshot.empty) {
                categorySnapshot.forEach(async (doc) => {
                    const categoryRef = doc.ref;
                    // Update nb_services field with an increment of 1
                    if (addOne) {
                        await updateDoc(categoryRef, {
                            nb_services: increment(1)
                        });
                    } else {
                        await updateDoc(categoryRef, {
                            nb_services: increment(-1)
                        });
                    }
                });

                // Look for cached data with keys starting with 'categoriesDataPage'
                let keys = [];
                for (let i = 0; i < localStorage.length; i++) {
                    keys.push(localStorage.key(i));
                }
                keys.map(key => {
                    if (key.startsWith("categoriesDataPage")) {
                        const cachedCategories = JSON.parse(localStorage.getItem(key)).data;

                        if (Array.isArray(cachedCategories)) {
                            cachedCategories.map(cat => {
                                if (cat.cat_name === categoryName) {
                                    if (addOne) {
                                        cat.nb_services += 1;
                                    } else {
                                        cat.nb_services -= 1;
                                    }
                                    localStorage.setItem(key, JSON.stringify({ data: cachedCategories }));
                                }
                            })
                        }
                    }
                });
            }
            if (oldCategoryName) {
                let queryRef = query(categoriesCollectionRef, where('cat_name', '==', oldCategoryName));
                const categorySnapshot = await getDocs(queryRef);
                if (!categorySnapshot.empty) {
                    categorySnapshot.forEach(async (doc) => {
                        const categoryRef = doc.ref;
                        // Update nb_services field with an increment of 1
                        await updateDoc(categoryRef, {
                            nb_services: increment(-1)
                        });
                    });

                    // Look for cached data with keys starting with 'categoriesDataPage'
                    let keys = [];
                    for (let i = 0; i < localStorage.length; i++) {
                        keys.push(localStorage.key(i));
                    }
                    keys.map(key => {
                        if (key.startsWith("categoriesDataPage")) {
                            const cachedCategories = JSON.parse(localStorage.getItem(key)).data;

                            if (Array.isArray(cachedCategories)) {
                                cachedCategories.map(cat => {
                                    if (cat.cat_name === oldCategoryName) {
                                        cat.nb_services -= 1;
                                        localStorage.setItem(key, JSON.stringify({ data: cachedCategories }));
                                    }
                                })
                            }
                        }
                    });
                }
            }
        } catch (error) {
            console.error("error in updatting the number of services of the category ", error)
        }
    }

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
                {message}
            </DialogTrigger>
            <DialogContent className="">
                <DialogHeader className="mb-3">
                    <DialogTitle className="flex items-center">{service ? "Update Service" : "Add New Service"} </DialogTitle>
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
                        <Label htmlFor="name" className="absolute -top-1.5 left-3 bg-card">Service Name</Label>
                        <Input type="text" id="name" placeholder="name" className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0 ${errors.serviceName && "border-destructive"}`}
                            value={serviceName} onChange={(e) => setServiceName(e.target.value)} />
                        {errors.serviceName && <span className="text-destructive">{errors.serviceName}</span>}
                    </div>
                    <div className="w-full relative mb-4">
                        <Label htmlFor="category" className="absolute -top-1.5 left-3 bg-card">Category</Label>
                        <Select id="category" defaultValue={service && service.service_cat} onValueChange={(value) => setServiceCategory(value)}>
                            <SelectTrigger id="category" className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0 ${errors.serviceCat && "border-destructive"}`}>
                                <SelectValue placeholder="Category" />
                            </SelectTrigger>
                            <SelectContent>
                                {loading ? "loading" :
                                    categories.length > 0 ?
                                        categories.map((category) => (
                                            <SelectItem key={category.id} value={category.cat_name}>{category.cat_name}</SelectItem>
                                        ))
                                        : "no categories avalable"}
                            </SelectContent>
                        </Select>
                        {errors.serviceCat && <span className="text-destructive">{errors.serviceCat}</span>}
                    </div>
                    <div className="flex mb-4">
                        <div className="items-top flex space-x-2 w-full">
                            <Checkbox id="terms1" checked={QuoteOnSite} onCheckedChange={() => { setQuoteOnSite(!QuoteOnSite); if (QuoteOnSite === false) setServicePrice(''); }} />
                            <div className="grid gap-1.5 leading-none">
                                <Label htmlFor="terms1" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Quote on our website</Label>
                            </div>
                        </div>
                        <div className="w-full relative">
                            <Label htmlFor="price" className="absolute -top-1.5 left-3 bg-card">Service Price</Label>
                            <Input type="text" id="price" placeholder="Price" className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0 ${errors.servicePrice && "border-destructive"}`}
                                value={servicePrice} onChange={(e) => setServicePrice(e.target.value)} disabled={QuoteOnSite} />
                            {errors.servicePrice && <span className="text-destructive">{errors.servicePrice}</span>}
                        </div>
                    </div>


                    {isSubmitting && (
                        <Progress value={uploadProgress} />
                    )}

                    {errors.uploadError && <span className="text-destructive">{errors.uploadError}</span>}
                    {errors.serviceError && <span className="text-destructive">{errors.serviceError}</span>}
                    {errors.DuplicateError && <span className="text-destructive">{errors.DuplicateError}</span>}


                    <DialogFooter className="flex-col sm:justify-between">
                        {service !== null && service !== undefined &&
                            <Button size="icon" variant="destructive" className="w-full mb-4 sm:mb-0" type="button" disabled={isSubmitting} onClick={() => deleteService()}>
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

export default ServicesActions;