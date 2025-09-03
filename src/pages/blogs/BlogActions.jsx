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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FileImage, Loader2, Trash } from "lucide-react";
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/components/ui/use-toast";

import { storage, db } from "@/config/firebase";
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { addDoc, collection, deleteDoc, doc, updateDoc } from "firebase/firestore";


const BlogsActions = ({ message, blog, setBlogs, setTotalBlogs, totalBlogs, currentPage, setCurrentPage }) => {
    const [dialogOpen, setDialogOpen] = useState(false);

    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [blogTitle, setBlogTitle] = useState('');
    const [blogLink, setBlogLink] = useState('');
    const [audience, setAudience] = useState('Tnkers');
    const [errors, setErrors] = useState({});

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(null);

    const blogCollectionRef = collection(db, 'blogs');
    const { toast } = useToast()


    useEffect(() => {
        if (blog) {
            setSelectedPhoto(blog.blog_image);
            setBlogTitle(blog.blog_title);
            setBlogLink(blog.blog_link);
            setAudience(blog.blog_audiance);
        }
    }, [])

    const handleImageChange = (e) => {
        let file = e.target.files[0]
        if (file) setSelectedPhoto(file)
        else setSelectedPhoto(null)
    }

    const createBlog = async () => {
        const fileName = new Date().getTime() + selectedPhoto.name
        const storageRef = ref(storage, `blog_images/${fileName}`);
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
                // Create blog in Firestore
                const docRef = await addDoc(blogCollectionRef, {
                    blog_title: blogTitle,
                    blog_link: blogLink,
                    for: audience,
                    blog_image: downloadURL,
                    added_at: new Date().toISOString().slice(0, 23).replace('T', ' ')
                });

                // Get the ID of the created document
                const docId = docRef.id;
                // Prepare data for cache update
                const newBlogData = {
                    id: docId,
                    for: audience,
                    blog_link: blogLink,
                    added_at: new Date().toISOString().slice(0, 23).replace('T', ' '),
                    blog_image: downloadURL,
                    blog_title: blogTitle
                };

                // Retrieve existing cached data
                const cachedData = localStorage.getItem('blogsDataPage1');
                let cachedDataArray = [];
                if (cachedData) {
                    cachedDataArray = JSON.parse(cachedData).data;
                }

                // Prepend the new blog data to the existing cached data
                const updatedCachedData = {
                    timestamp: Date.now(),
                    data: [newBlogData, ...cachedDataArray] // Insert at the beginning
                };

                // Update the cache with the combined data
                localStorage.setItem('blogsDataPage1', JSON.stringify(updatedCachedData));
                setBlogs(updatedCachedData.data);
                setTotalBlogs(totalBlogs + 1);
                setCurrentPage(1)

                // Reset form fields and states
                resetFormFields();
                toast({ title: "Blog created successfully." })
                setDialogOpen(false)
            } catch (error) {
                console.error('Error creating blog:', error);
                setErrors({ blogError: "Error creating blog" });
                setIsSubmitting(false);
                toast({ title: "Error creating blog.", variant: "destructive" })
            } finally {
                setIsSubmitting(false);
                setUploadProgress(null);
            }
        }
        )
    }

    const updateBlogdata = async (downloadURL) => {
        try {
            // Update the blog in Firestore
            const blogDocRef = doc(blogCollectionRef, blog.id);
            await updateDoc(blogDocRef, {
                blog_title: blogTitle,
                blog_link: blogLink,
                for: audience,
                blog_image: downloadURL,
            });

            // Update the blog in the cache
            const cachedData = localStorage.getItem(`blogsDataPage${currentPage}`);
            let cachedDataArray = [];
            if (cachedData) {
                cachedDataArray = JSON.parse(cachedData).data;
                const updatedIndex = cachedDataArray.findIndex((cachedBlog) => cachedBlog.id === blog.id);
                if (updatedIndex !== -1) {
                    cachedDataArray[updatedIndex] = {
                        id: blog.id,
                        blog_title: blogTitle,
                        blog_link: blogLink,
                        for: audience,
                        blog_image: downloadURL,
                        added_at: blog.blog_added_at
                    };
                }
                localStorage.setItem(`blogsDataPage${currentPage}`, JSON.stringify({ timestamp: Date.now(), data: cachedDataArray }));
                setBlogs(cachedDataArray);
            }
            toast({ title: "Blog updated successfully." })
        } catch (error) {
            console.error('Error updating blog:', error);
            setErrors({ blogError: "Error updating blog" });
            toast({ variant: "destructive", title: "Error updating blog." })
            setIsSubmitting(false);
        } finally {
            setIsSubmitting(false);
            setUploadProgress(null);
        }
    }

    const updateBlog = async () => {
        let downloadURL = blog.blog_image;

        // Handle image upload if selectedPhoto is a File
        if (selectedPhoto instanceof File) {
            const fileName = new Date().getTime() + selectedPhoto.name;
            const storageRef = ref(storage, `blog_images/${fileName}`);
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
                const desertRef = ref(storage, blog.blog_image);
                await deleteObject(desertRef);

                // Get download URL of the newly uploaded image
                downloadURL = await getDownloadURL(uploadTaskSnapshot.snapshot.ref);

                await updateBlogdata(downloadURL)
            })
        } else {
            await updateBlogdata(downloadURL)
        }
    }


    const handleFormSubmit = async (e) => {
        e.preventDefault();
        if (!selectedPhoto || !blogTitle.trim() || !blogLink.trim()) {
            setErrors({
                photoError: !selectedPhoto && "Please select a blog image.",
                blogTitle: !blogTitle.trim() && "Please enter blog title.",
                blogLink: !blogLink.trim() && "Please provide link to your blog post."
            });
            return;
        }

        setIsSubmitting(true);
        setErrors({});

        if (blog) {
            await updateBlog()
        } else {
            await createBlog()
        }
    };

    const resetFormFields = () => {
        setSelectedPhoto(null);
        setBlogTitle('');
        setBlogLink('');
        setAudience('Tnkers');
    };


    // Function to delete a blog and its image
    const deleteBlog = async () => {
        try {
            setIsSubmitting(true);
            // // Step 1: Delete blog document from Firestore collection
            const blogDocRef = doc(blogCollectionRef, blog.id);
            await deleteDoc(blogDocRef);
            setTotalBlogs(totalBlogs - 1);

            // // Step 2: Delete image from Firebase Storage
            const desertRef = ref(storage, blog.blog_image);
            deleteObject(desertRef);

            // Step 3: Update the cache
            const cachedData = JSON.parse(localStorage.getItem(`blogsDataPage${currentPage}`));
            if (cachedData && cachedData.data) {
                // Find index of the blog in cached data
                const index = cachedData.data.findIndex(item => item.id === blog.id);
                if (index !== -1) {
                    // Remove the blog from the array
                    cachedData.data.splice(index, 1);
                    // // Update the cache
                    localStorage.setItem(`blogsDataPage${currentPage}`, JSON.stringify(cachedData));
                    setBlogs(cachedData.data);
                }
            }

            toast({ title: "Blog deleted successfully." })
        } catch (error) {
            toast({ variant: "destructive", title: "Error deleting blog." })
            console.error('Error deleting blog:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
                {message}
            </DialogTrigger>
            <DialogContent className="">
                <DialogHeader className="mb-3">
                    <DialogTitle className="flex items-center">{blog ? "Update Blog" : "Add New Blog"} </DialogTitle>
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
                        <Label htmlFor="title" className="absolute -top-1.5 left-3 bg-card">Blog Title</Label>
                        <Input type="text" id="title" placeholder="title" className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0 ${errors.blogTitle && "border-destructive"}`}
                            value={blogTitle} onChange={(e) => setBlogTitle(e.target.value)} />
                        {errors.blogTitle && <span className="text-destructive">{errors.blogTitle}</span>}

                    </div>
                    <div className="w-full relative">
                        <Label htmlFor="link" className="absolute -top-1.5 left-3 bg-card">Blog Link</Label>
                        <Input type="text" id="link" placeholder="link" className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0 ${errors.blogLink && "border-destructive"}`}
                            value={blogLink} onChange={(e) => setBlogLink(e.target.value)} />
                        {errors.blogLink && <span className="text-destructive">{errors.blogLink}</span>}

                    </div>
                    <span className="font-medium">This will be displayed for</span>
                    <RadioGroup defaultValue={audience} onValueChange={(value) => setAudience(value)} className="flex gap-5 mb-4">
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="Tnkers" id="Tnkers" />
                            <Label htmlFor="Tnkers">Tnkers</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="Tnkers Pro" id="TnkersPro" />
                            <Label htmlFor="TnkersPro">Tnkers Pro</Label>
                        </div>
                    </RadioGroup>

                    {isSubmitting && (
                        <Progress value={uploadProgress} />
                    )}

                    {errors.uploadError && <span className="text-destructive">{errors.uploadError}</span>}
                    {errors.blogError && <span className="text-destructive">{errors.blogError}</span>}


                    <DialogFooter className="flex-col sm:justify-between">
                        {blog !== null && blog !== undefined &&
                            <Button size="icon" variant="destructive" className="w-full mb-4 sm:mb-0" type="button" disabled={isSubmitting} onClick={() => deleteBlog()}>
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

export default BlogsActions;