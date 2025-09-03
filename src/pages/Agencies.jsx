import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button";
import LoadingBar from "@/components/loading/LoadingBar";
import { useToast } from "@/components/ui/use-toast"
import { db } from "@/config/firebase";
import { collection } from "firebase/firestore";
import { fetchFirestoreData, fetchTotalData, formatTimeSinceLastCheck, handleCacheClear, isCacheExpired } from "@/utils/firestoreUtils";
import { Copy, Eye, EyeOff, Pencil } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "react-router-dom";


const LOCAL_STORAGE_KEY_PREFIX = 'agenciesDataPage';
const CACHE_EXPIRATION_TIME = 60 * 60 * 1000;

const Agencies = () => {
    const [agencies, setAgencies] = useState([]);
    const [totalAgencies, setTotalAgencies] = useState(0);
    const [loading, setLoading] = useState(true);
    const [lastDoc, setLastDoc] = useState(null); // To keep track of the last document fetched
    const [firstDoc, setFirstDoc] = useState(null); // To keep track of the first document fetched
    const [goNext, setGoNext] = useState(true) // Flag to indicate if we should go for next page or not.
    const [goPrev, setGoPrev] = useState(false) // Flag to indicate if we should go for prev page or not.
    const [currentPage, setCurrentPage] = useState(1); // Current page
    const itemsPerPage = 5; // Number of items to fetch per page
    const [error, setError] = useState(null);
    const [cachedData, setCachedData] = useState(true);

    const agenciesCollectionRef = collection(db, "agencies");
    const [lastCheck, setLastCheck] = useState("")

    const { toast } = useToast()

    useEffect(() => {
        setError();

        // Check if data for the current page is available in local storage
        const cachedAgencies = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}${currentPage}`);
        if (cachedAgencies && JSON.parse(cachedAgencies).data.length && !isCacheExpired(JSON.parse(cachedAgencies), CACHE_EXPIRATION_TIME)) {
            setAgencies(JSON.parse(cachedAgencies).data);
            setLoading(false);
            setLastCheck(formatTimeSinceLastCheck(JSON.parse(cachedAgencies).timestamp))
        } else {
            // this is a function to fetch data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchFirestoreData(
                "agencies", agenciesCollectionRef, "created_at", "desc", itemsPerPage, currentPage, goNext, goPrev, lastDoc,
                setLastDoc, firstDoc, setFirstDoc, setLoading, setError, LOCAL_STORAGE_KEY_PREFIX, setAgencies, setCurrentPage, null, null
            )
            setLastCheck(formatTimeSinceLastCheck(Date.now()))
        }
    }, [currentPage, cachedData])

    // Effect hook to fetch total number of agencies
    useEffect(() => {
        // Check if data for total number of data is available in local storage
        const cachedTotalAgencies = localStorage.getItem(`agenciesDataPageTotal`);
        if (cachedTotalAgencies && !isCacheExpired(JSON.parse(cachedTotalAgencies), CACHE_EXPIRATION_TIME)) {
            setTotalAgencies(JSON.parse(cachedTotalAgencies).data);
        } else {
            // this is a function to fetch total data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchTotalData(agenciesCollectionRef, setTotalAgencies, "agenciesDataPageTotal", null, null)
        }
    }, [cachedData]);

    //function to copy UID of user
    const copyUID = (id) => {
        navigator.clipboard.writeText(id);
        toast({ title: "UID copied to clipboard", description: id })
    }

    // State to track whether each password is visible or not
    const [passwordVisibility, setPasswordVisibility] = useState(
        agencies.map(() => false)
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
                        onClick={() => handleCacheClear(LOCAL_STORAGE_KEY_PREFIX, setCurrentPage, setCachedData, cachedData)}>List of Agencies {totalAgencies}</Button>
                </CardTitle>
                <CardDescription>last check: {lastCheck}</CardDescription>
            </CardHeader>
            <CardContent className="mt-5 md:mt-0 p-0 md:p-6">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-secondary text-[15px] h-14">
                            <TableHead className="font-bold">UID</TableHead>
                            <TableHead className="font-bold">Name</TableHead>
                            <TableHead className="font-bold">Activities</TableHead>
                            <TableHead className="font-bold">Tax Number</TableHead>
                            <TableHead className="font-bold">Phone</TableHead>
                            <TableHead className="font-bold">City</TableHead>
                            <TableHead className="font-bold">Start Date</TableHead>
                            <TableHead className="font-bold">Created At</TableHead>
                            <TableHead className="font-bold">Password</TableHead>
                            <TableHead className="font-bold">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? ( // Render loading screen if loading state is true
                            <TableRow className="hover:bg-background">
                                <TableCell colSpan={9} className="h-20">
                                    <div className="flex justify-center">
                                        <LoadingBar className={"w-1/2 "} />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : error ?
                            <TableRow className="hover:bg-background">
                                <TableCell colSpan={9} className="h-20">
                                    <div className="flex justify-center">
                                        {error}
                                    </div>
                                </TableCell>
                            </TableRow>
                            : agencies.length > 0 ?
                                agencies.map((agencie, index) => (
                                    <TableRow key={agencie.id}>
                                        <TableCell>
                                            <Button variant="icon" onClick={() => copyUID(agencie.id)}>
                                                <Copy />
                                            </Button>
                                        </TableCell>
                                        <TableCell className="flex items-center gap-2">
                                            <Avatar className="rounded-full h-16 w-16">
                                                <AvatarImage src={agencie.photoURL ? agencie.photoURL : "/images/insta Logo.png"} />
                                                <AvatarFallback>{`agencie ${agencie.name}`}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p>{agencie.name}</p>
                                                <p className="dark:text-muted-foreground">{agencie.email}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell>{agencie.activities}</TableCell>
                                        <TableCell>{agencie.matFiscal}</TableCell>
                                        <TableCell>{agencie.phone}</TableCell>
                                        <TableCell>{agencie.pays}</TableCell>
                                        <TableCell>{agencie.dateStart}</TableCell>
                                        <TableCell>
                                            {
                                                new Date(agencie.created_at.seconds * 1000).getFullYear() + "/" +
                                                String(new Date(agencie.created_at.seconds * 1000).getMonth() + 1).padStart(2, '0') + "/" +
                                                String(new Date(agencie.created_at.seconds * 1000).getDate()).padStart(2, '0') + " "
                                            }
                                        </TableCell>
                                        <TableCell>
                                            {agencie.password && (
                                                <div className="flex items-center">
                                                    {passwordVisibility[index] ? (
                                                        agencie.password
                                                    ) : (
                                                        "*****"
                                                    )}
                                                    <Button size="icon" variant="ghost" onClick={() => togglePasswordVisibility(index)} className="ml-2 h-5 w-5">
                                                        {passwordVisibility[index] ? <EyeOff /> : <Eye />}
                                                    </Button>
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Link to={`/agency/${agencie.id}`}><Button size="icon" variant="link"><Pencil /></Button> </Link>
                                        </TableCell>
                                    </TableRow>
                                )) :
                                <TableRow>
                                    <TableCell colSpan={9} className="h-20">
                                        <div className="flex justify-center">
                                            No agencies available
                                        </div>
                                    </TableCell>
                                </TableRow>}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>

    );
}

export default Agencies;