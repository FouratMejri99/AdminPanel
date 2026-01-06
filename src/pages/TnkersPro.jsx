import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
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
import LoadingBar from "@/components/loading/LoadingBar";
import { Loader2, Copy, Eye, EyeOff, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { db } from "@/config/firebase";
import { collection } from "firebase/firestore";
import { fetchFirestoreData, fetchTotalData, formatTimeSinceLastCheck, handleCacheClear, handleNextPage, handlePrevPage, isCacheExpired } from "@/utils/firestoreUtils"
import { Link } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast"

const HANDYMAN_LOCAL_STORAGE_KEY_PREFIX = 'handymanDataPage';
const HANDYMAN_CACHE_EXPIRATION_TIME = 60 * 60 * 1000;

const TnkersPro = () => {
    const [tnkersPro, setTnkersPro] = useState([]);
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
    const [totalTnkersPro, setTotalTnkersPro] = useState(0);
    const [totalTnkersProAPPROVED, setTotalTnkersProAPPROVED] = useState(0);
    const [totalTnkersProOPENED, setTotalTnkersProOPENED] = useState(0);
    const [totalTnkersProREJECTED, setTotalTnkersProREJECTED] = useState(0);
    const [totalTnkersProDELETED, setTotalTnkersProDELETED] = useState(0);
    const [totalTnkersProBLOCKED, setTotalTnkersProBLOCKED] = useState(0);
    const { toast } = useToast()

    const tnkersProCollectionRef = collection(db, "users");
    const [lastCheck, setLastCheck] = useState("")

    const [selectedStatus, setSelectedStatus] = useState('');

    useEffect(() => {
        setError();

        // Check if data for the current page is available in local storage
        const cachedTnkersPro = localStorage.getItem(`${HANDYMAN_LOCAL_STORAGE_KEY_PREFIX}${selectedStatus}${currentPage}`);
        if (cachedTnkersPro && JSON.parse(cachedTnkersPro).data.length && !isCacheExpired(JSON.parse(cachedTnkersPro), HANDYMAN_CACHE_EXPIRATION_TIME)) {
            setTnkersPro(JSON.parse(cachedTnkersPro).data);
            setLoading(false);
            setLastCheck(formatTimeSinceLastCheck(JSON.parse(cachedTnkersPro).timestamp))
        } else {
            // this is a function to fetch data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchFirestoreData(
                "users", tnkersProCollectionRef, null, null, itemsPerPage, currentPage, goNext, goPrev, lastDoc,
                setLastDoc, firstDoc, setFirstDoc, setLoading, setError, HANDYMAN_LOCAL_STORAGE_KEY_PREFIX + selectedStatus, setTnkersPro, setCurrentPage, "runtimeType", "handyman", selectedStatus
            )
            setLastCheck(formatTimeSinceLastCheck(Date.now()))
        }
    }, [currentPage, cachedData, selectedStatus])


    // Effect hook to fetch total number of blogs
    useEffect(() => {
        // Check if data for total number of data is available in local storage
        const cachedTotalTnkersPro = localStorage.getItem(`handymanDataPageTotal`);
        if (cachedTotalTnkersPro && !isCacheExpired(JSON.parse(cachedTotalTnkersPro), HANDYMAN_CACHE_EXPIRATION_TIME)) {
            setTotalTnkersPro(JSON.parse(cachedTotalTnkersPro).data);
        } else {
            // this is a function to fetch total data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchTotalData(tnkersProCollectionRef, setTotalTnkersPro, "handymanDataPageTotal", "runtimeType", "handyman")
        }

        const cachedTotalTnkersProAPPROVED = localStorage.getItem(`handymanDataPageTotalAPPROVED`);
        if (cachedTotalTnkersProAPPROVED && !isCacheExpired(JSON.parse(cachedTotalTnkersProAPPROVED), HANDYMAN_CACHE_EXPIRATION_TIME)) {
            setTotalTnkersProAPPROVED(JSON.parse(cachedTotalTnkersProAPPROVED).data);
        } else {
            fetchTotalData(tnkersProCollectionRef, setTotalTnkersProAPPROVED, "handymanDataPageTotalAPPROVED", "status", "APPROVED")
        }

        const cachedTotalTnkersProOPENED = localStorage.getItem(`handymanDataPageTotalOPENED`);
        if (cachedTotalTnkersProOPENED && !isCacheExpired(JSON.parse(cachedTotalTnkersProOPENED), HANDYMAN_CACHE_EXPIRATION_TIME)) {
            setTotalTnkersProOPENED(JSON.parse(cachedTotalTnkersProOPENED).data);
        } else {
            fetchTotalData(tnkersProCollectionRef, setTotalTnkersProOPENED, "handymanDataPageTotalOPENED", "status", "OPENED")
        }

        const cachedTotalTnkersProREJECTED = localStorage.getItem(`handymanDataPageTotalREJECTED`);
        if (cachedTotalTnkersProREJECTED && !isCacheExpired(JSON.parse(cachedTotalTnkersProREJECTED), HANDYMAN_CACHE_EXPIRATION_TIME)) {
            setTotalTnkersProREJECTED(JSON.parse(cachedTotalTnkersProREJECTED).data);
        } else {
            fetchTotalData(tnkersProCollectionRef, setTotalTnkersProREJECTED, "handymanDataPageTotalREJECTED", "status", "REJECTED")
        }

        const cachedTotalTnkersProBLOCKED = localStorage.getItem(`handymanDataPageTotalBLOCKED`);
        if (cachedTotalTnkersProBLOCKED && !isCacheExpired(JSON.parse(cachedTotalTnkersProBLOCKED), HANDYMAN_CACHE_EXPIRATION_TIME)) {
            setTotalTnkersProBLOCKED(JSON.parse(cachedTotalTnkersProBLOCKED).data);
        } else {
            fetchTotalData(tnkersProCollectionRef, setTotalTnkersProBLOCKED, "handymanDataPageTotalBLOCKED", "status", "BLOCKED")
        }

        const cachedTotalTnkersProDELETED = localStorage.getItem(`handymanDataPageTotalDELETED`);
        if (cachedTotalTnkersProDELETED && !isCacheExpired(JSON.parse(cachedTotalTnkersProDELETED), HANDYMAN_CACHE_EXPIRATION_TIME)) {
            setTotalTnkersProDELETED(JSON.parse(cachedTotalTnkersProDELETED).data);
        } else {
            fetchTotalData(tnkersProCollectionRef, setTotalTnkersProDELETED, "handymanDataPageTotalDELETED", "isDeleted", true)
        }
    }, [cachedData]);

    // Calculate total number of pages
    const totalPages = Math.ceil(totalTnkersPro / itemsPerPage);

    //function to copy UID of user
    const copyUID = (id) => {
        navigator.clipboard.writeText(id);
        toast({ title: "UID copied to clipboard", description: id })
    }

    // State to track whether each password is visible or not
    const [passwordVisibility, setPasswordVisibility] = useState(
        tnkersPro.map(() => false)
    );

    // Function to toggle the visibility of a specific password
    const togglePasswordVisibility = (index) => {
        setPasswordVisibility((prevVisibility) => {
            const newVisibility = [...prevVisibility];
            newVisibility[index] = !newVisibility[index];
            return newVisibility;
        });
    };
    return (
        <Card className="border-transparent md:border-border">
            <CardHeader className="p-0 md:p-6">
                <CardTitle>
                    <Button size="sm" variant="link" className="text-xl sm:text-2xl text-primary-foreground dark:text-primary px-0"
                        onClick={() => { handleCacheClear(HANDYMAN_LOCAL_STORAGE_KEY_PREFIX, setCurrentPage, setCachedData, cachedData); setSelectedStatus("") }}>
                        List of Professionals
                    </Button>
                    <p className="text-xs p-0 mb-2 md:mb-0">last check: {lastCheck}</p>
                </CardTitle>
            </CardHeader>
            <CardContent className="mt-5 md:mt-0 p-0 md:px-6">
                <div className="flex gap-6 w-full bg-accent p-3 pb-0 rounded-t-xl border-b-4 dark:border-b-muted overflow-auto">
                    <div className={`flex items-center gap-2 pb-2 cursor-pointer border-b-2 transition-all ${selectedStatus === "" && "border-b-primary"} hover:border-b-primary`}
                        onClick={() => setSelectedStatus("")}>
                        All <Badge className={"rounded-md text-white"}>{totalTnkersPro}</Badge>
                    </div>
                    <div className={`flex items-center gap-2 pb-2 cursor-pointer border-b-2 transition-all ${selectedStatus === "APPROVED" ? "border-b-[#2ECC71]" : "border-b-transparent"} hover:border-b-[#2ECC71]`}
                        onClick={() => setSelectedStatus("APPROVED")}>
                        APPROVED <Badge className={"rounded-md text-white bg-[#2ECC71] hover:bg-[#2ECC71]/50"}>{totalTnkersProAPPROVED}</Badge>
                    </div>
                    <div className={`flex items-center gap-2 pb-2 cursor-pointer border-b-2 transition-all ${selectedStatus === "OPENED" ? "border-b-[#196aaf]" : "border-b-transparent"} hover:border-b-[#196aaf]`}
                        onClick={() => setSelectedStatus("OPENED")}>
                        OPENED <Badge className={"rounded-md text-white bg-[#196aaf] hover:bg-[#196aaf]/50"}>{totalTnkersProOPENED}</Badge>
                    </div>
                    <div className={`flex items-center gap-2 pb-2 cursor-pointer border-b-2 transition-all ${selectedStatus === "REJECTED" ? "border-b-destructive" : "border-b-transparent"} hover:border-b-destructive `}
                        onClick={() => setSelectedStatus("REJECTED")}>
                        REJECTED <Badge variant={"destructive"} className={"rounded-md"}>{totalTnkersProREJECTED}</Badge>
                    </div>
                    <div className={`flex items-center gap-2 pb-2 cursor-pointer border-b-2 transition-all ${selectedStatus === "BLOCKED" ? "border-b-[#f0786a]" : "border-b-transparent"} hover:border-b-[#f0786a]`}
                        onClick={() => setSelectedStatus("BLOCKED")}>
                        BLOCKED <Badge className={"rounded-md text-white bg-[#f0786a] hover:bg-[#f0786a]/50 "}>{totalTnkersProBLOCKED}</Badge>
                    </div>
                    <div className={`flex items-center gap-2 pb-2 cursor-pointer border-b-2 transition-all ${selectedStatus === "DELETED" ? "border-b-secondary-foreground/50" : "border-b-transparent"} hover:border-b-secondary-foreground/50 `}
                        onClick={() => setSelectedStatus("DELETED")}>
                        DELETED <Badge variant={"secondary"} className={"rounded-md text-white bg-secondary-foreground/50 hover:bg-secondary-foreground/25"}>{totalTnkersProDELETED}</Badge>
                    </div>
                </div>
                <Table>
                    <TableHeader>
                        <TableRow className="bg-secondary text-[15px]">
                            <TableHead className="">UID</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Pseudo</TableHead>
                            <TableHead>Phone</TableHead>
                            <TableHead>Region</TableHead>
                            <TableHead>Password</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? ( // Render loading screen if loading state is true
                            <TableRow className="hover:bg-background">
                                <TableCell colSpan={10} className="h-20">
                                    <div className="flex justify-center">
                                        <LoadingBar className={"w-1/2 "} />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) :
                            tnkersPro.length > 0 ?
                                tnkersPro.map((tnkerPro, index) => (
                                    <TableRow key={tnkerPro.id}>
                                        <TableCell>
                                            <Button variant="icon" onClick={() => copyUID(tnkerPro.id)}>
                                                <Copy />
                                            </Button>
                                        </TableCell>
                                        <TableCell className="flex items-center gap-2">
                                            <Avatar className="rounded-xl h-16 w-16">
                                                <AvatarImage src={tnkerPro.pdp ? tnkerPro.pdp : "/images/insta Logo.png"} />
                                                <AvatarFallback>{`tnkerPro ${tnkerPro.name}`}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p>{tnkerPro.name}</p>
                                                <p className="text-muted-foreground">{tnkerPro.email}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell>{tnkerPro.pseudo}</TableCell>
                                        <TableCell>{tnkerPro.phone}</TableCell>
                                        <TableCell>
                                            {tnkerPro.region.length > 50 ? tnkerPro.region.substring(0, 50) + "..." : tnkerPro.region}
                                        </TableCell>
                                        <TableCell>
                                            {tnkerPro.password && (
                                                <div className="flex items-center">
                                                    {passwordVisibility[index] ? (
                                                        tnkerPro.password
                                                    ) : (
                                                        "*****"
                                                    )}
                                                    <Button size="icon" variant="ghost" onClick={() => togglePasswordVisibility(index)} className="ml-2 h-5 w-5">
                                                        {passwordVisibility[index] ? <EyeOff /> : <Eye />}
                                                    </Button>
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell>{tnkerPro.status}</TableCell>
                                        <TableCell>
                                            <Link to={`/tnkerspro/${tnkerPro.id}`}><Button size="icon" variant="link"><Pencil /></Button> </Link>
                                        </TableCell>
                                    </TableRow>
                                )) :
                                <TableRow>
                                    <TableCell colSpan={10} className="h-20">
                                        <div className="flex justify-center">
                                            No handyman available
                                        </div>
                                    </TableCell>
                                </TableRow>
                        }
                    </TableBody>
                </Table>
                {error ? "" :
                    <Pagination className={"border-t"}>
                        <PaginationContent className={"md:gap-96"}>
                            <Button variant="link" className="text-primary-foreground dark:text-primary dark:disabled:text-white" onClick={() => handlePrevPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={loading || currentPage === 1}>
                                <PaginationItem className="flex items-center">
                                    <PaginationPrevious /> {loading && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                </PaginationItem>
                            </Button>
                            <Button variant="link" className="text-primary-foreground dark:text-primary dark:disabled:text-white" onClick={() => handleNextPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={loading || tnkersPro.length < itemsPerPage || currentPage >= totalPages}>
                                <PaginationItem className="flex items-center">
                                    <PaginationNext /> {loading && (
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

export default TnkersPro;