import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Pencil, Plus } from "lucide-react";
import { db } from "@/config/firebase";
import { useEffect, useState } from "react";
import { getDocs, collection } from "firebase/firestore";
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
import LoadingBar from "@/components/loading/LoadingBar";
import { fetchFirestoreData, fetchTotalData, formatTimeSinceLastCheck, handleCacheClear, handleNextPage, handlePrevPage, isCacheExpired } from "@/utils/firestoreUtils"
import CategoriesActions from "./CategoriesActions"


const CATEGORIES_LOCAL_STORAGE_KEY_PREFIX = 'categoriesDataPage';
const CATEGORIES_CACHE_EXPIRATION_TIME = 60 * 60 * 1000;

const Categories = () => {
    const [categories, setCategories] = useState([]);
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
    const [totalCategories, setTotalCategories] = useState(0);
    const [lastCheck, setLastCheck] = useState("")

    const categoriesCollectionRef = collection(db, "categories");

    useEffect(() => {
        setError();

        // Check if data for the current page is available in local storage
        const cachedCategories = localStorage.getItem(`${CATEGORIES_LOCAL_STORAGE_KEY_PREFIX}${currentPage}`);
        if (cachedCategories && JSON.parse(cachedCategories).data.length && !isCacheExpired(JSON.parse(cachedCategories), CATEGORIES_CACHE_EXPIRATION_TIME)) {
            setCategories(JSON.parse(cachedCategories).data);
            setLoading(false);
            setLastCheck(formatTimeSinceLastCheck(JSON.parse(cachedCategories).timestamp))
        } else {
            // this is a function to fetch data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchFirestoreData(
                "categories", categoriesCollectionRef, "created_at", "desc", itemsPerPage, currentPage, goNext, goPrev, lastDoc,
                setLastDoc, firstDoc, setFirstDoc, setLoading, setError, CATEGORIES_LOCAL_STORAGE_KEY_PREFIX, setCategories, setCurrentPage
            )
            setLastCheck(formatTimeSinceLastCheck(Date.now()))
        }
    }, [currentPage, cachedData])

    // Effect hook to fetch total number of blogs
    useEffect(() => {
        // Check if data for total number of data is available in local storage
        const cachedTotalCategories = localStorage.getItem(`categoriesDataPageTotal`);
        if (cachedTotalCategories && !isCacheExpired(JSON.parse(cachedTotalCategories), CATEGORIES_CACHE_EXPIRATION_TIME)) {
            setTotalCategories(JSON.parse(cachedTotalCategories).data);
        } else {
            // this is a function to fetch total data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchTotalData(categoriesCollectionRef, setTotalCategories, "categoriesDataPageTotal")
        }
    }, [cachedData]);

    // Calculate total number of pages
    const totalPages = Math.ceil(totalCategories / itemsPerPage);

    return (
        <Card className="border-transparent md:border-border">
            <CardHeader className="p-0 md:p-6">
                <CardTitle className="sm:flex text-xl sm:text-2xl justify-between items-center">
                    <div>
                        <Button size="sm" variant="link" className="text-xl sm:text-2xl text-primary-foreground dark:text-primary px-0" onClick={() => handleCacheClear(CATEGORIES_LOCAL_STORAGE_KEY_PREFIX, setCurrentPage, setCachedData, cachedData)}>Recent Categories {totalCategories > 0 ? "(" + totalCategories + ")" : ""}</Button>
                        <p className="text-xs p-0 mb-2 md:mb-0">last check: {lastCheck}</p>
                    </div>
                    <CategoriesActions message={<Button size="sm" variant="outline"><Plus /> Add new Category</Button>}
                        setCategories={setCategories} setTotalCategories={setTotalCategories} totalCategories={totalCategories} setCurrentPage={setCurrentPage} totalPages={totalPages} />
                </CardTitle>
            </CardHeader>
            <CardContent className="mt-5 md:mt-0 p-0 md:p-6">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[150px] font-bold">Image</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Number of services</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? ( // Render loading screen if loading state is true
                            <TableRow className="hover:bg-background">
                                <TableCell colSpan={4} className="h-20">
                                    <div className="flex justify-center">
                                        <LoadingBar className={"w-1/2 "} />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : error ?
                            <TableRow className="hover:bg-background">
                                <TableCell colSpan={4} className="h-20">
                                    <div className="flex justify-center">
                                        {error}
                                    </div>
                                </TableCell>
                            </TableRow>
                            :
                            categories.length > 0 ?
                                categories.map((category) => (
                                    <TableRow key={category.id}>
                                        <TableCell>
                                            <img src={category.cat_image} alt={`Category ${category.id}`} className="w-20 h-auto dark:bg-white" />
                                        </TableCell>
                                        <TableCell>{category.cat_name}</TableCell>
                                        <TableCell>{category.nb_services}</TableCell>
                                        <TableCell>
                                            <CategoriesActions message={<Button size="icon" variant="link"><Pencil /></Button>}
                                                category={{ id: category.id, cat_name: category.cat_name, cat_image: category.cat_image, nb_services: category.nb_services }}
                                                setCategories={setCategories} setTotalCategories={setTotalCategories} totalCategories={totalCategories} currentPage={currentPage} />
                                        </TableCell>
                                    </TableRow>
                                )) :
                                <TableRow>
                                    <TableCell colSpan={4} className="h-20">
                                        <div className="flex justify-center">
                                            No categories available
                                        </div>
                                    </TableCell>
                                </TableRow>
                        }
                    </TableBody>
                </Table>
                {error || totalCategories < itemsPerPage ? "" :
                    <Pagination className={"border-t"}>
                        <PaginationContent className={"gap-96"}>
                            <Button variant="link" className="disabled:text-white" onClick={() => handlePrevPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={loading || currentPage === 1}>
                                <PaginationItem className="flex items-center">
                                    <PaginationPrevious className={"text-primary-foreground dark:text-primary"} /> {loading && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                </PaginationItem>
                            </Button>
                            <Button variant="link" className="disabled:text-white" onClick={() => handleNextPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={loading || categories.length < itemsPerPage || currentPage >= totalPages}>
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

export default Categories;