import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import LoadingBar from "@/components/loading/LoadingBar";
import { Loader2, Pencil } from "lucide-react";
import { collection, doc } from "firebase/firestore";
import { db } from "@/config/firebase";
import { fetchFirestoreData, fetchTotalData, handleCacheClear, isCacheExpired } from "@/utils/firestoreUtils";
import SubscriptionsActions from "./SubscriptionsActions";

const CACHE_EXPIRATION_TIME = 60 * 60 * 1000;

const Subscriptions = ({ agency, agencyId }) => {
    const [subscriptions, setSubscriptions] = useState([]);
    const [totalSubscriptions, setTotalSubscriptions] = useState(0);

    const [tableLoading, setTableLoading] = useState(true);
    const [error, setError] = useState(null);

    const [lastDoc, setLastDoc] = useState(null); // To keep track of the last document fetched
    const [firstDoc, setFirstDoc] = useState(null);
    const [goNext, setGoNext] = useState(true) // Flag to indicate if we should go for next page or not.
    const [goPrev, setGoPrev] = useState(false) // Flag to indicate if we should go for prev page or not.
    const [currentPage, setCurrentPage] = useState(1); // Current page
    const itemsPerPage = 5; // Number of items to fetch per page

    const [cachedData, setCachedData] = useState(true);

    const totalPages = Math.ceil(totalSubscriptions / itemsPerPage);

    const getSubscriptionsByAgency = async () => {
        const cachePrefix = `${agencyId}subscriptionpage`;
        const agencyRef = doc(db, "agencies", agencyId);

        const subscriptionsCollectionRef = collection(agencyRef, "subscriptions");

        // Check if data for the current page is available in local storage
        const cachedSubscriptions = localStorage.getItem(cachePrefix + currentPage);
        if (cachedSubscriptions && !isCacheExpired(JSON.parse(cachedSubscriptions), CACHE_EXPIRATION_TIME)) {
            setSubscriptions(JSON.parse(cachedSubscriptions).data);
            setTableLoading(false);
        } else {
            fetchFirestoreData(
                "subscriptions", subscriptionsCollectionRef, "created_at", "desc", itemsPerPage, currentPage, goNext, goPrev, lastDoc,
                setLastDoc, firstDoc, setFirstDoc, setTableLoading, setError, cachePrefix, setSubscriptions, setCurrentPage, null, null
            )
        }

        // Check if data for total number of data is available in local storage
        const cachedTotalSubscriptions = localStorage.getItem(`${agencyId}subscriptionpageTotal`);
        if (cachedTotalSubscriptions && !isCacheExpired(JSON.parse(cachedTotalSubscriptions), CACHE_EXPIRATION_TIME)) {
            setTotalSubscriptions(JSON.parse(cachedTotalSubscriptions).data);
        } else {
            // this is a function to fetch total data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchTotalData(subscriptionsCollectionRef, setTotalSubscriptions, `${agencyId}subscriptionpageTotal`, null, null)
        }
    }

    useEffect(() => {
        if (agency)
            getSubscriptionsByAgency();
    }, [currentPage, cachedData])

    return (
        <Card className="rounded-xl">
            <CardHeader className="relative">
                <CardTitle className="absolute -top-5 left-3">
                    <Button variant="link" className="sm:text-2xl text-primary-foreground dark:text-primary text-2xl font-semibold leading-none tracking-tight"
                        onClick={() => handleCacheClear(`${agencyId}subscriptionpage`, setCurrentPage, setCachedData, cachedData)}>
                        Plan Subscriptions {totalSubscriptions > 0 ? "(" + totalSubscriptions + ")" : ""}
                    </Button>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader className="bg-secondary text-[15px]">
                        <TableRow className="h-14">
                            <TableHead>Name</TableHead>
                            <TableHead>Max Clients</TableHead>
                            <TableHead>Max Staff</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Periode</TableHead>
                            <TableHead>Start Date</TableHead>
                            <TableHead>End Date</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Created At</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {tableLoading ? ( // Render loading screen if loading state is true
                            <TableRow className="hover:bg-background">
                                <TableCell colSpan={9} className="h-20">
                                    <div className="flex justify-center">
                                        <LoadingBar className={"w-1/2 "} />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) :
                            error ?
                                <TableRow className="hover:bg-background">
                                    <TableCell colSpan={8} className="h-20">
                                        <div className="flex justify-center">
                                            {error}
                                        </div>
                                    </TableCell>
                                </TableRow>
                                :
                                subscriptions.length > 0 ?
                                    subscriptions.map((subscription) => (
                                        <TableRow key={subscription.id}>
                                            <TableCell>{subscription.name}</TableCell>
                                            <TableCell>{subscription.maxClients}</TableCell>
                                            <TableCell>{subscription.maxStaff}</TableCell>
                                            <TableCell>{subscription.price}DT {subscription.haveCoupon && "(with " + subscription.haveCoupon + "% coupon)"} </TableCell>
                                            <TableCell>{subscription.periode}</TableCell>
                                            <TableCell>
                                                {subscription.startDate ?
                                                    new Date(subscription.startDate.seconds * 1000).getFullYear() + "/" +
                                                    String(new Date(subscription.startDate.seconds * 1000).getMonth() + 1).padStart(2, '0') + "/" +
                                                    String(new Date(subscription.startDate.seconds * 1000).getDate()).padStart(2, '0') + " " +
                                                    String(new Date(subscription.startDate.seconds * 1000).getHours()).padStart(2, '0') + ":" +
                                                    String(new Date(subscription.startDate.seconds * 1000).getMinutes()).padStart(2, '0')
                                                    :
                                                    "Not Started Yet"
                                                }
                                            </TableCell>
                                            <TableCell>
                                                {subscription.endDate ?
                                                    new Date(subscription.endDate.seconds * 1000).getFullYear() + "/" +
                                                    String(new Date(subscription.endDate.seconds * 1000).getMonth() + 1).padStart(2, '0') + "/" +
                                                    String(new Date(subscription.endDate.seconds * 1000).getDate()).padStart(2, '0') + " " +
                                                    String(new Date(subscription.endDate.seconds * 1000).getHours()).padStart(2, '0') + ":" +
                                                    String(new Date(subscription.endDate.seconds * 1000).getMinutes()).padStart(2, '0')
                                                    :
                                                    "Not Started Yet"
                                                }
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className={`${subscription.status === "Pending" && "bg-secondary"} ${subscription.status === "Active" && "bg-primary"} ${subscription.status === "Expired" && "bg-destructive text-destructive-foreground"}`}>
                                                    {subscription.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {
                                                    new Date(subscription.created_at.seconds * 1000).getFullYear() + "/" +
                                                    String(new Date(subscription.created_at.seconds * 1000).getMonth() + 1).padStart(2, '0') + "/" +
                                                    String(new Date(subscription.created_at.seconds * 1000).getDate()).padStart(2, '0') + " " +
                                                    String(new Date(subscription.created_at.seconds * 1000).getHours()).padStart(2, '0') + ":" +
                                                    String(new Date(subscription.created_at.seconds * 1000).getMinutes()).padStart(2, '0')
                                                }
                                            </TableCell>
                                            <TableCell>
                                                {subscription.status === "Pending" &&
                                                    < SubscriptionsActions message={<Button size="icon" variant="link"><Pencil /></Button>} subscription={subscription} agencyId={agencyId} currentPage={currentPage} setSubscriptions={setSubscriptions} />
                                                }
                                            </TableCell>
                                        </TableRow>
                                    )) :
                                    <TableRow>
                                        <TableCell colSpan={8} className="h-20">
                                            <div className="flex md:justify-center">
                                                No subscriptions available
                                            </div>
                                        </TableCell>
                                    </TableRow>
                        }
                    </TableBody>
                </Table>
                {error ? "" :
                    <Pagination className={"border-t"}>
                        <PaginationContent className={"md:gap-96"}>
                            <Button variant="link" className="disabled:text-white" onClick={() => handlePrevPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={tableLoading || currentPage === 1}>
                                <PaginationItem className="flex items-center">
                                    <PaginationPrevious className={"text-primary-foreground dark:text-primary"} /> {tableLoading && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                </PaginationItem>
                            </Button>
                            <Button variant="link" className="disabled:text-white" onClick={() => handleNextPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={tableLoading || subscriptions.length < itemsPerPage || currentPage >= totalPages}>
                                <PaginationItem className="flex items-center">
                                    <PaginationNext className={"text-primary-foreground dark:text-primary"} /> {tableLoading && (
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

export default Subscriptions;