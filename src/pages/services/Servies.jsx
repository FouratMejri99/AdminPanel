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
import { db } from "@/config/firebase";
import { collection, doc, getDoc, getDocs, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox"
import { fetchAllData, fetchFirestoreData, fetchTotalData, formatTimeSinceLastCheck, handleCacheClear, handleNextPage, handlePrevPage, isCacheExpired } from "@/utils/firestoreUtils"
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Loader2, Pencil, Plus } from "lucide-react";
import ServicesActions from "./ServicesActions";
import { useToast } from "@/components/ui/use-toast";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"


const SERVICES_LOCAL_STORAGE_KEY_PREFIX = 'servicesDataPage';
const SERVICES_CACHE_EXPIRATION_TIME = 60 * 60 * 1000;

const Services = () => {
    const [services, setServices] = useState([]);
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
    const [totalServices, setTotalServices] = useState(0);
    const [lastCheck, setLastCheck] = useState("")

    const servicesCollectionRef = collection(db, "services");
    const categoriesCollectionRef = collection(db, "categories");

    const { toast } = useToast()

    const [categories, setCategories] = useState([]);
    const [open, setOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState("");
    const [categoryLoading, setCategoryLoading] = useState(true)

    const handleCategoryChange = (category) => {
        setCurrentPage(1);
        if (category === selectedCategory) setSelectedCategory("")
        else setSelectedCategory(category)
    }

    useEffect(() => {
        setError();

        // Check if data for the current page is available in local storage
        const cachedServices = localStorage.getItem(`${SERVICES_LOCAL_STORAGE_KEY_PREFIX}${selectedCategory}${currentPage}`);
        if (cachedServices && JSON.parse(cachedServices).data.length && !isCacheExpired(JSON.parse(cachedServices), SERVICES_CACHE_EXPIRATION_TIME)) {
            setServices(JSON.parse(cachedServices).data);
            setLoading(false);
            setLastCheck(formatTimeSinceLastCheck(JSON.parse(cachedServices).timestamp))
        } else {
            // this is a function to fetch data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            if (selectedCategory !== "") {
                fetchFirestoreData(
                    "services", servicesCollectionRef, null, null, itemsPerPage, currentPage, goNext, goPrev, lastDoc,
                    setLastDoc, firstDoc, setFirstDoc, setLoading, setError, SERVICES_LOCAL_STORAGE_KEY_PREFIX + selectedCategory, setServices, setCurrentPage, "categorie_name", selectedCategory
                )
            } else {
                fetchFirestoreData(
                    "services", servicesCollectionRef, null, null, itemsPerPage, currentPage, goNext, goPrev, lastDoc,
                    setLastDoc, firstDoc, setFirstDoc, setLoading, setError, SERVICES_LOCAL_STORAGE_KEY_PREFIX + selectedCategory, setServices, setCurrentPage
                )
            }
            setLastCheck(formatTimeSinceLastCheck(Date.now()))
        }
    }, [currentPage, cachedData, selectedCategory])

    // Effect hook to fetch total number of services
    useEffect(() => {
        // Check if data for total number of data is available in local storage
        const cachedTotalServices = localStorage.getItem(`servicesDataPageTotal`);
        if (cachedTotalServices && !isCacheExpired(JSON.parse(cachedTotalServices), SERVICES_CACHE_EXPIRATION_TIME)) {
            setTotalServices(JSON.parse(cachedTotalServices).data);
        } else {
            // this is a function to fetch total data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchTotalData(servicesCollectionRef, setTotalServices, "servicesDataPageTotal")
        }
    }, [cachedData]);

    // fetch all categories
    useEffect(() => {
        const cachedCategories = localStorage.getItem("servicesDataPageCategories");
        if (cachedCategories) {
            setCategories(JSON.parse(cachedCategories).data);
            setCategoryLoading(false)
        } else {
            fetchAllData(categoriesCollectionRef, setCategories, "servicesDataPageCategories", setCategoryLoading)
        }
    })

    // Calculate total number of pages
    const totalPages = Math.ceil(totalServices / itemsPerPage);

    const toggleMostRequested = async (index, id) => {
        try {
            const serviceRef = doc(servicesCollectionRef, id);

            // Fetch the current data of the service from Firestore
            const serviceSnapshot = await getDoc(serviceRef);
            const serviceData = serviceSnapshot.data();

            // Toggle the most_requested field
            const updatedMostRequested = !serviceData.most_requested;

            // Update the most_requested field in Firestore
            await updateDoc(serviceRef, { most_requested: updatedMostRequested });

            setServices(prevServices => {
                const updatedServices = [...prevServices];
                updatedServices[index] = {
                    ...updatedServices[index],
                    most_requested: !updatedServices[index].most_requested
                };
                return updatedServices;
            });
            toast({ title: "Most requested field updated successfully." })
        } catch (error) {
            console.error('Error updating most_requested field:', error);
            toast({ title: "Error updating Most Requested field.", variant: "destructive" })
        }
    };

    return (
        <Card className="border-transparent md:border-border">
            <CardHeader className="p-0 md:p-6">
                <CardTitle className="sm:flex text-xl sm:text-2xl justify-between items-center">
                    <div>
                        <Button size="sm" variant="link" className="text-xl sm:text-2xl text-primary-foreground dark:text-primary px-0"
                            onClick={() => { handleCacheClear(SERVICES_LOCAL_STORAGE_KEY_PREFIX, setCurrentPage, setCachedData, cachedData); setSelectedCategory("") }}>
                            List of Services {totalServices > 0 ? "(" + totalServices + ")" : ""}
                        </Button>
                        <p className="text-xs p-0 mb-2 md:mb-0">last check: {lastCheck}</p>
                    </div>
                    <ServicesActions message={<Button size="sm" variant="outline"><Plus /> Add new Service</Button>}
                        setServices={setServices} setTotalServices={setTotalServices} totalServices={totalServices} setCurrentPage={setCurrentPage} totalPages={totalPages} />
                </CardTitle>
            </CardHeader>
            <CardContent className="mt-5 md:mt-0 p-0 md:p-6">
                {!categoryLoading &&
                    <div className="mb-1">
                        <DropdownMenu onOpenChange={() => setOpen(!open)}>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm" className="w-44 h-12 justify-between">
                                    Categories {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" >
                                <DropdownMenuLabel>Categories</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {categories.map((category, index) => (
                                    <DropdownMenuCheckboxItem key={index}
                                        checked={selectedCategory === category.cat_name}
                                        onCheckedChange={() => handleCategoryChange(category.cat_name)}
                                        onSelect={(e) => e.preventDefault()} >
                                        {category.cat_name}
                                    </DropdownMenuCheckboxItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                }
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[150px]">Image</TableHead>
                            <TableHead className="w-[350px]">Name</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Most Requested</TableHead>
                            <TableHead>Category</TableHead>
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
                            services.length > 0 ?
                                services.map((service, index) => (
                                    <TableRow key={service.id}>
                                        <TableCell>
                                            <img src={service.service_image} alt={`Service ${index}`} className="w-20 h-10 dark:bg-white" loading="lazy" />
                                        </TableCell>
                                        <TableCell>{service.service_name}</TableCell>
                                        <TableCell>{service.price}</TableCell>
                                        <TableCell className="flex">
                                            <Checkbox checked={service.most_requested} className="w-6 h-6" onCheckedChange={() => toggleMostRequested(index, service.id)} />
                                        </TableCell>
                                        <TableCell>{service.categorie_name}</TableCell>
                                        <TableCell>
                                            <ServicesActions message={<Button size="icon" variant="link"><Pencil /></Button>}
                                                service={{ id: service.id, service_name: service.service_name, service_image: service.service_image, service_price: service.price, service_cat: service.categorie_name, service_most_requested: service.most_requested }}
                                                setServices={setServices} setTotalServices={setTotalServices} totalServices={totalServices} currentPage={currentPage} />
                                        </TableCell>
                                    </TableRow>
                                )) :
                                <TableRow>
                                    <TableCell colSpan={6} className="h-20">
                                        <div className="flex justify-center">
                                            No services available
                                        </div>
                                    </TableCell>
                                </TableRow>
                        }
                    </TableBody>
                </Table>
                {error || totalServices < itemsPerPage ? "" :
                    <Pagination className={"border-t"}>
                        <PaginationContent className={"md:gap-96"}>
                            <Button variant="link" className="disabled:text-white" onClick={() => handlePrevPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={loading || currentPage === 1}>
                                <PaginationItem className="flex items-center">
                                    <PaginationPrevious className={"text-primary-foreground dark:text-primary"} /> {loading && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                </PaginationItem>
                            </Button>
                            <Button variant="link" className="disabled:text-white" onClick={() => handleNextPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={loading || services.length < itemsPerPage || currentPage >= totalPages}>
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

export default Services;