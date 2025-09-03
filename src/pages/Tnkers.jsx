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
import { Plus, Loader2, Copy, EyeOff, Eye, Pencil } from "lucide-react";
import { db } from "@/config/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { fetchFirestoreData, fetchTotalData, formatTimeSinceLastCheck, handleCacheClear, handleNextPage, handlePrevPage, isCacheExpired } from "@/utils/firestoreUtils"
import { Link } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const CLIENT_LOCAL_STORAGE_KEY_PREFIX = 'clientDataPage';
const CLIENT_CACHE_EXPIRATION_TIME = 60 * 60 * 1000;

const Tnkers = () => {
    const [clients, setClients] = useState([]);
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
    const [totalClients, setTotalClients] = useState(0);
    const { toast } = useToast()
    const [lastCheck, setLastCheck] = useState("")

    const clientsCollectionRef = collection(db, "users");

    useEffect(() => {
        setError();

        // Check if data for the current page is available in local storage
        const cachedClients = localStorage.getItem(`${CLIENT_LOCAL_STORAGE_KEY_PREFIX}${currentPage}`);
        if (cachedClients && JSON.parse(cachedClients).data.length && !isCacheExpired(JSON.parse(cachedClients), CLIENT_CACHE_EXPIRATION_TIME)) {
            setClients(JSON.parse(cachedClients).data);
            setLoading(false);
            setLastCheck(formatTimeSinceLastCheck(JSON.parse(cachedClients).timestamp))
        } else {
            // this is a function to fetch data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchFirestoreData(
                "users", clientsCollectionRef, null, null, itemsPerPage, currentPage, goNext, goPrev, lastDoc,
                setLastDoc, firstDoc, setFirstDoc, setLoading, setError, CLIENT_LOCAL_STORAGE_KEY_PREFIX, setClients, setCurrentPage, "runtimeType", "client"
            )
            setLastCheck(formatTimeSinceLastCheck(Date.now()))
        }
    }, [currentPage, cachedData])


    // Effect hook to fetch total number of blogs
    useEffect(() => {
        // Check if data for total number of data is available in local storage
        const cachedTotalClient = localStorage.getItem(`clientDataPageTotal`);
        if (cachedTotalClient && !isCacheExpired(JSON.parse(cachedTotalClient), CLIENT_CACHE_EXPIRATION_TIME)) {
            setTotalClients(JSON.parse(cachedTotalClient).data);
        } else {
            // this is a function to fetch total data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchTotalData(clientsCollectionRef, setTotalClients, "clientDataPageTotal", "runtimeType", "client")
        }
    }, [cachedData]);

    // Calculate total number of pages
    const totalPages = Math.ceil(totalClients / itemsPerPage);

    //function to copy UID of user
    const copyUID = (id) => {
        navigator.clipboard.writeText(id);
        toast({ title: "UID copied to clipboard", description: id })
    }

    // State to track whether each password is visible or not
    const [passwordVisibility, setPasswordVisibility] = useState(
        clients.map(() => false)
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
                <CardTitle className="flex items-center">
                    <div>
                        <Button size="sm" variant="link" className="text-xl sm:text-2xl text-primary-foreground dark:text-primary px-0"
                            onClick={() => handleCacheClear(CLIENT_LOCAL_STORAGE_KEY_PREFIX, setCurrentPage, setCachedData, cachedData)}>
                            List of Tnkers {totalClients > 0 ? "(" + totalClients + ")" : ""}
                        </Button>
                        <p className="text-xs p-0 mb-2 md:mb-0">last check: {lastCheck}</p>
                    </div>
                    {/* <Button size="sm" className="ml-auto font-bold"><Plus /> add User</Button> */}
                </CardTitle>
            </CardHeader>
            <CardContent className="mt-5 md:mt-0 p-0 md:p-6">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>UID</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Pseudo</TableHead>
                            <TableHead>Phone</TableHead>
                            <TableHead className="w-full">Region</TableHead>
                            <TableHead>Password</TableHead>
                            {/* <TableHead>Actions</TableHead> */}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? ( // Render loading screen if loading state is true
                            <TableRow className="hover:bg-background">
                                <TableCell colSpan={8} className="h-20">
                                    <div className="flex justify-center">
                                        <LoadingBar className={"w-1/2 "} />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) :
                            clients.length > 0 ?
                                clients.map((client, index) => (
                                    <TableRow key={client.id}>
                                        <TableCell>
                                            <Button variant="icon" onClick={() => copyUID(client.id)}>
                                                <Copy />
                                            </Button>
                                        </TableCell>
                                        <TableCell className="flex items-center gap-2">
                                            <Avatar className="rounded-xl h-16 w-16">
                                                <AvatarImage src={client.pdp ? client.pdp : "/images/insta Logo.png"} />
                                                <AvatarFallback>{`client ${client.name}`}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p>{client.name}</p>
                                                <p className="text-muted-foreground">{client.email}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell>{client.pseudo}</TableCell>
                                        <TableCell>{client.phone}</TableCell>
                                        <TableCell>
                                            {client.region.length > 50 ? client.region.substring(0, 50) + "..." : client.region}
                                        </TableCell>
                                        <TableCell>
                                            {client.password && (
                                                <div className="flex items-center">
                                                    {passwordVisibility[index] ? (
                                                        client.password
                                                    ) : (
                                                        "*****"
                                                    )}
                                                    <Button size="sm" variant="icon" onClick={() => togglePasswordVisibility(index)}>
                                                        {passwordVisibility[index] ? <EyeOff /> : <Eye />}
                                                    </Button>
                                                </div>
                                            )}
                                        </TableCell>
                                        {/* <TableCell>
                                            <Link to={`/tnkers/${client.id}`}><Button size="icon" variant="link"><Pencil /></Button> </Link>
                                        </TableCell> */}
                                    </TableRow>
                                )) :
                                <TableRow>
                                    <TableCell colSpan={8} className="h-20">
                                        <div className="flex justify-center">
                                            No clients available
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
                            <Button variant="link" className="text-primary-foreground dark:text-primary dark:disabled:text-white" onClick={() => handleNextPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={loading || clients.length < itemsPerPage || currentPage >= totalPages}>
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

export default Tnkers;