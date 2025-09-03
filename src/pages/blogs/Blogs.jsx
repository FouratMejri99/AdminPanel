import { useEffect, useState } from "react";
import LoadingBar from "@/components/loading/LoadingBar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination"
import { Button } from "@/components/ui/button";
import { ExternalLink, Loader2, Pencil, Plus } from "lucide-react";

import { db } from "@/config/firebase";
import { collection } from "firebase/firestore";
import { fetchFirestoreData, fetchTotalData, formatTimeSinceLastCheck, handleCacheClear, handleNextPage, handlePrevPage, isCacheExpired } from "@/utils/firestoreUtils"
import BlogActions from "./BlogActions";



const BLOGS_LOCAL_STORAGE_KEY_PREFIX = 'blogsDataPage';
const BLOGS_CACHE_EXPIRATION_TIME = 30 * 24 * 60 * 60 * 1000;

const Blogs = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastDoc, setLastDoc] = useState(null); // To keep track of the last document fetched
    const [firstDoc, setFirstDoc] = useState(null); // To keep track of the first document fetched
    const [goNext, setGoNext] = useState(true) // Flag to indicate if we should go for next page or not.
    const [goPrev, setGoPrev] = useState(false) // Flag to indicate if we should go for prev page or not.
    const [currentPage, setCurrentPage] = useState(1); // Current page
    const itemsPerPage = 5; // Number of items to fetch per page
    const [error, setError] = useState(null);
    const [cachedData, setCachedData] = useState(true);
    // Add state for the total number of blogs
    const [totalBlogs, setTotalBlogs] = useState(0);

    const [lastCheck, setLastCheck] = useState("")

    const blogsCollectionRef = collection(db, "blogs");

    useEffect(() => {
        setError();

        // Check if data for the current page is available in local storage
        const cachedBlogs = localStorage.getItem(`${BLOGS_LOCAL_STORAGE_KEY_PREFIX}${currentPage}`);
        if (cachedBlogs && JSON.parse(cachedBlogs).data.length && !isCacheExpired(JSON.parse(cachedBlogs), BLOGS_CACHE_EXPIRATION_TIME)) {
            setBlogs(JSON.parse(cachedBlogs).data);
            setLoading(false);
            setLastCheck(formatTimeSinceLastCheck(JSON.parse(cachedBlogs).timestamp))
        } else {
            // this is a function to fetch data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchFirestoreData(
                "blogs", blogsCollectionRef, "added_at", "desc", itemsPerPage, currentPage, goNext, goPrev, lastDoc,
                setLastDoc, firstDoc, setFirstDoc, setLoading, setError, BLOGS_LOCAL_STORAGE_KEY_PREFIX, setBlogs, setCurrentPage
            )
            setLastCheck(formatTimeSinceLastCheck(Date.now()))
        }
    }, [currentPage, cachedData])

    // Effect hook to fetch total number of blogs
    useEffect(() => {
        // Check if data for total number of data is available in local storage
        const cachedTotalBlogs = localStorage.getItem(`blogsDataPageTotal`);
        if (cachedTotalBlogs && !isCacheExpired(JSON.parse(cachedTotalBlogs), BLOGS_CACHE_EXPIRATION_TIME)) {
            setTotalBlogs(JSON.parse(cachedTotalBlogs).data);
        } else {
            // this is a function to fetch total data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchTotalData(blogsCollectionRef, setTotalBlogs, "blogsDataPageTotal")
        }
    }, [cachedData]);

    // Calculate total number of pages
    const totalPages = Math.ceil(totalBlogs / itemsPerPage);




    return (
        <Card className="border-transparent md:border-border">
            <CardHeader className="p-0 md:p-6">
                <CardTitle className="flex justify-between">
                    <div>
                        <Button size="sm" variant="link" className="text-xl sm:text-2xl text-primary-foreground dark:text-primary px-0"
                            onClick={() => handleCacheClear(BLOGS_LOCAL_STORAGE_KEY_PREFIX, setCurrentPage, setCachedData, cachedData)}>
                            Recent Blogs {totalBlogs > 0 ? "(" + totalBlogs + ")" : ""}
                        </Button>
                        <p className="text-xs p-0 mb-2 md:mb-0">last check: {lastCheck}</p>
                    </div>

                    <BlogActions message={<Button size="sm" variant="outline"><Plus /> Add new Blog</Button>}
                        setBlogs={setBlogs} setTotalBlogs={setTotalBlogs} totalBlogs={totalBlogs} setCurrentPage={setCurrentPage} />
                </CardTitle>
            </CardHeader>
            <CardContent className="mt-5 md:mt-0 p-0 md:p-6">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[50px]">Link</TableHead>
                            <TableHead className="w-[150px]">Cover Image</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>For</TableHead>
                            <TableHead>Date Added</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? ( // Render loading screen if loading state is true
                            <TableRow className="hover:bg-background">
                                <TableCell colSpan={6} className="h-20">
                                    <div className="flex justify-center">
                                        <LoadingBar className={"w-1/2 "} />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) :
                            error ?
                                <TableRow className="hover:bg-background">
                                    <TableCell colSpan={6} className="h-20">
                                        <div className="flex justify-center">
                                            {error}
                                        </div>
                                    </TableCell>
                                </TableRow>
                                :
                                blogs.length > 0 ?
                                    // console.log(blogs)
                                    blogs.map((blog, index) => (
                                        <TableRow key={blog.id}>
                                            <TableCell>
                                                <a href={blog.blog_link} target="_blank"><ExternalLink /></a>
                                            </TableCell>
                                            <TableCell>
                                                <img src={blog.blog_image} alt={`Blog ${index}`} className="w-24 h-24 dark:bg-white" loading="lazy" />
                                            </TableCell>
                                            <TableCell>{blog.blog_title}</TableCell>
                                            <TableCell>{blog.for}</TableCell>
                                            <TableCell>{blog.added_at}</TableCell>

                                            <TableCell>
                                                <BlogActions message={<Button size="icon" variant="link"><Pencil /></Button>}
                                                    blog={{ id: blog.id, blog_title: blog.blog_title, blog_link: blog.blog_link, blog_audiance: blog.for, blog_image: blog.blog_image, blog_added_at: blog.added_at }}
                                                    setBlogs={setBlogs} setTotalBlogs={setTotalBlogs} totalBlogs={totalBlogs} currentPage={currentPage} />
                                            </TableCell>
                                        </TableRow>
                                    )) :
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-20">
                                            <div className="flex justify-center">
                                                No blogs available
                                            </div>
                                        </TableCell>
                                    </TableRow>
                        }
                    </TableBody>
                </Table>
                {error || totalBlogs < itemsPerPage ? "" :
                    <Pagination className={"border-t"}>
                        <PaginationContent className={"gap-96"}>
                            <Button variant="link" className="disabled:text-white" onClick={() => handlePrevPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={loading || currentPage === 1}>
                                <PaginationItem className="flex items-center">
                                    <PaginationPrevious className={"text-primary-foreground dark:text-primary"} /> {loading && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                </PaginationItem>
                            </Button>
                            <Button variant="link" className="disabled:text-white" onClick={() => handleNextPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={loading || blogs.length < itemsPerPage || currentPage >= totalPages}>
                                <PaginationItem className="flex items-center">
                                    <PaginationNext className={"text-primary-foreground dark:text-primary"} /> {loading && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                </PaginationItem>
                            </Button>
                        </PaginationContent>
                    </Pagination>
                }
            </CardContent>
        </Card>
    );
}

export default Blogs;