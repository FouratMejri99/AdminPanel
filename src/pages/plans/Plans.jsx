import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Pencil, Plus } from "lucide-react";
import PlanActions from "./PlanActions";
import { useEffect, useState } from "react";
import { fetchFirestoreData, fetchTotalData, formatTimeSinceLastCheck, handleCacheClear, handleNextPage, handlePrevPage, isCacheExpired } from "@/utils/firestoreUtils";
import LoadingBar from "@/components/loading/LoadingBar";
import { collection } from "firebase/firestore";
import { db } from "@/config/firebase";
import { Checkbox } from "@/components/ui/checkbox";
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";


const LOCAL_STORAGE_KEY_PREFIX = 'plansDataPage';
const CACHE_EXPIRATION_TIME = 60 * 60 * 1000;

const Plans = () => {
    const [plans, setPlans] = useState([]);
    const [totalPlans, setTotalPlans] = useState(0);
    const [loading, setLoading] = useState(true);
    const [lastDoc, setLastDoc] = useState(null); // To keep track of the last document fetched
    const [firstDoc, setFirstDoc] = useState(null); // To keep track of the first document fetched
    const [goNext, setGoNext] = useState(true) // Flag to indicate if we should go for next page or not.
    const [goPrev, setGoPrev] = useState(false) // Flag to indicate if we should go for prev page or not.
    const [currentPage, setCurrentPage] = useState(1); // Current page
    const itemsPerPage = 5; // Number of items to fetch per page
    const [error, setError] = useState(null);
    const [cachedData, setCachedData] = useState(true);

    const plansCollectionRef = collection(db, "plans");
    const [lastCheck, setLastCheck] = useState("")

    useEffect(() => {
        setError();

        // Check if data for the current page is available in local storage
        const cachedPlans = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}${currentPage}`);
        if (cachedPlans && JSON.parse(cachedPlans).data.length && !isCacheExpired(JSON.parse(cachedPlans), CACHE_EXPIRATION_TIME)) {
            setPlans(JSON.parse(cachedPlans).data);
            setLoading(false);
            setLastCheck(formatTimeSinceLastCheck(JSON.parse(cachedPlans).timestamp))
        } else {
            // this is a function to fetch data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchFirestoreData(
                "plans", plansCollectionRef, "created_at", "desc", itemsPerPage, currentPage, goNext, goPrev, lastDoc,
                setLastDoc, firstDoc, setFirstDoc, setLoading, setError, LOCAL_STORAGE_KEY_PREFIX, setPlans, setCurrentPage, null, null
            )
            setLastCheck(formatTimeSinceLastCheck(Date.now()))
        }
    }, [currentPage, cachedData])

    // Effect hook to fetch total number of plans
    useEffect(() => {
        // Check if data for total number of data is available in local storage
        const cachedTotalPlans = localStorage.getItem(`plansDataPageTotal`);
        if (cachedTotalPlans && !isCacheExpired(JSON.parse(cachedTotalPlans), CACHE_EXPIRATION_TIME)) {
            setTotalPlans(JSON.parse(cachedTotalPlans).data);
        } else {
            // this is a function to fetch total data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchTotalData(plansCollectionRef, setTotalPlans, "plansDataPageTotal", null, null)
        }
    }, [cachedData]);

    const totalPages = Math.ceil(totalPlans / itemsPerPage);

    return (
        <Card className="border-transparent md:border-border">
            <CardHeader className="p-0 md:p-6">
                <CardTitle className="flex">
                    <Button size="sm" variant="link" className="text-xl sm:text-2xl text-primary-foreground dark:text-primary px-0 mr-auto"
                        onClick={() => handleCacheClear(LOCAL_STORAGE_KEY_PREFIX, setCurrentPage, setCachedData, cachedData)}>Plans List {totalPlans}</Button>
                    <PlanActions message={<Button variant="secondary" className="font-bold">Add Plan <Plus /></Button>} setPlans={setPlans} setTotalPlans={setTotalPlans}
                        totalPlans={totalPlans} setCurrentPage={setCurrentPage} totalPages={totalPages} />
                </CardTitle>
                <CardDescription>Last Check : {lastCheck}</CardDescription>
            </CardHeader>
            <CardContent className="mt-5 md:mt-0 p-0 md:p-6">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-secondary text-[15px] h-14">
                            <TableHead className="font-bold">Name</TableHead>
                            <TableHead className="font-bold">Max Staff</TableHead>
                            <TableHead className="font-bold">Max Clients</TableHead>
                            <TableHead className="font-bold">Show in Registrations</TableHead>
                            <TableHead className="font-bold">Created At</TableHead>
                            <TableHead className="font-bold">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? ( // Render loading screen if loading state is true
                            <TableRow className="hover:bg-background">
                                <TableCell colSpan={7} className="h-20">
                                    <div className="flex justify-center">
                                        <LoadingBar className={"w-1/2 "} />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : error ?
                            <TableRow className="hover:bg-background">
                                <TableCell colSpan={7} className="h-20">
                                    <div className="flex justify-center">
                                        {error}
                                    </div>
                                </TableCell>
                            </TableRow>
                            : plans.length > 0 ?
                                plans.map((plan, index) => (
                                    <TableRow key={plan.id}>
                                        <TableCell>{plan.name}</TableCell>
                                        <TableCell>{plan.maxStaff}</TableCell>
                                        <TableCell>{plan.maxClients}</TableCell>
                                        <TableCell><Checkbox checked={plan.showInRegistration} className="h-10 w-10 cursor-default" /> </TableCell>
                                        <TableCell>
                                            {
                                                new Date(plan.created_at.seconds * 1000).getFullYear() + "/" +
                                                String(new Date(plan.created_at.seconds * 1000).getMonth() + 1).padStart(2, '0') + "/" +
                                                String(new Date(plan.created_at.seconds * 1000).getDate()).padStart(2, '0') + " "
                                            }
                                        </TableCell>
                                        <TableCell>
                                            <PlanActions message={<Button size="icon" variant="link" className="font-bold"><Pencil /></Button>} setPlans={setPlans} setTotalPlans={setTotalPlans}
                                                totalPlans={totalPlans} currentPage={currentPage} totalPages={totalPages} plan={plan} />
                                        </TableCell>
                                    </TableRow>
                                )) :
                                <TableRow>
                                    <TableCell colSpan={7} className="h-20">
                                        <div className="flex justify-center">
                                            No plans available
                                        </div>
                                    </TableCell>
                                </TableRow>
                        }
                    </TableBody>
                </Table>
                {error || totalPlans < itemsPerPage ? "" :
                    <Pagination className={"border-t"}>
                        <PaginationContent className={"gap-96"}>
                            <Button variant="link" className="disabled:text-white" onClick={() => handlePrevPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={loading || currentPage === 1}>
                                <PaginationItem className="flex items-center">
                                    <PaginationPrevious className={"text-primary-foreground dark:text-primary"} /> {loading && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                </PaginationItem>
                            </Button>
                            <Button variant="link" className="disabled:text-white" onClick={() => handleNextPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={loading || plans.length < itemsPerPage || currentPage >= totalPages}>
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

export default Plans;