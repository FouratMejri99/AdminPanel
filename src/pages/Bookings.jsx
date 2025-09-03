import LoadingBar from "@/components/loading/LoadingBar";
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
import { db } from "@/config/firebase";
import { collection } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { fetchFirestoreData, fetchTotalData, formatTimeSinceLastCheck, handleCacheClear, handleNextPage, handlePrevPage, isCacheExpired } from "@/utils/firestoreUtils"

const BOOKINGS_LOCAL_STORAGE_KEY_PREFIX = 'bookingsDataPage';
const BOOKINGS_CACHE_EXPIRATION_TIME = 60 * 60 * 1000;

const Bookings = () => {
    const [bookings, setBookings] = useState([]); // State to store fetched bookings
    const [loading, setLoading] = useState(true); // State to track loading status
    const [lastDoc, setLastDoc] = useState(null); // To keep track of the last document fetched
    const [firstDoc, setFirstDoc] = useState(null); // To keep track of the first document fetched
    const [goNext, setGoNext] = useState(true) // Flag to indicate if we should go for next page or not.
    const [goPrev, setGoPrev] = useState(false) // Flag to indicate if we should go for prev page or not.
    const [currentPage, setCurrentPage] = useState(1); // Current page
    const itemsPerPage = 5; // Number of items to fetch per page
    const bookingsCollectionRef = collection(db, "appointements");
    const [error, setError] = useState(null);
    const [cachedData, setCachedData] = useState(true);
    // Add state for the total number of bookings
    const [totalBookings, setTotalBookings] = useState(0);
    const [lastCheck, setLastCheck] = useState("")

    // Effect hook to fetch initial data and set initial state
    useEffect(() => {
        setError();

        // Check if data for the current page is available in local storage
        const cachedBookings = localStorage.getItem(`${BOOKINGS_LOCAL_STORAGE_KEY_PREFIX}${currentPage}`);
        if (cachedBookings && JSON.parse(cachedBookings).data.length && !isCacheExpired(JSON.parse(cachedBookings), BOOKINGS_CACHE_EXPIRATION_TIME)) {
            setBookings(JSON.parse(cachedBookings).data);
            setLoading(false);
            setLastCheck(formatTimeSinceLastCheck(JSON.parse(cachedBookings).timestamp))
        } else {
            // this is a function to fetch data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchFirestoreData(
                "appointements", bookingsCollectionRef, "created_at", "desc", itemsPerPage, currentPage, goNext, goPrev, lastDoc,
                setLastDoc, firstDoc, setFirstDoc, setLoading, setError, BOOKINGS_LOCAL_STORAGE_KEY_PREFIX, setBookings, setCurrentPage
            )
            setLastCheck(formatTimeSinceLastCheck(Date.now()))
        }
    }, [currentPage, cachedData]) // Depend on currentPage so that the effect runs when currentPage changes

    // Effect hook to fetch total number of bookings
    useEffect(() => {
        // Check if data for total number of data is available in local storage
        const cachedTotalBookings = localStorage.getItem(`bookingsDataPageTotal`);
        if (cachedTotalBookings && !isCacheExpired(JSON.parse(cachedTotalBookings), BOOKINGS_CACHE_EXPIRATION_TIME)) {
            setTotalBookings(JSON.parse(cachedTotalBookings).data);
        } else {
            // this is a function to fetch total data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchTotalData(bookingsCollectionRef, setTotalBookings, "bookingsDataPageTotal")
        }
    }, [cachedData]);

    // Calculate total number of pages
    const totalPages = Math.ceil(totalBookings / itemsPerPage);

    return (
        <Card className="border-transparent bg-background">
            <CardHeader className="p-0 md:px-6 md:pt-6">
                <CardTitle className="flex justify-between">
                    <div>
                        <Button size="sm" variant="link" className="text-xl sm:text-2xl text-primary-foreground dark:text-primary px-0"
                            onClick={() => handleCacheClear(BOOKINGS_LOCAL_STORAGE_KEY_PREFIX, setCurrentPage, setCachedData, cachedData)}>
                            Recent Bookings {totalBookings > 0 ? "(" + totalBookings + ")" : ""}
                        </Button>
                        <p className="text-xs p-0 mb-2 md:mb-0">last check: {lastCheck}</p>
                    </div>
                </CardTitle>
            </CardHeader>
            <CardContent className="mt-5 md:mt-0 p-0 md:p-6">
                <div className="border rounded-md shadow-md bg-card">
                    <Table>
                        <TableHeader className="bg-secondary text-[15px]">
                            <TableRow className="h-14">
                                <TableHead>Owner</TableHead>
                                <TableHead>Sneyyi</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead className="w-[150px]">Services</TableHead>
                                <TableHead >Starting price</TableHead>
                                <TableHead>Date Time</TableHead>
                                <TableHead>Distance</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="w-[150px]">Created At</TableHead>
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
                            ) :
                                error ?
                                    <TableRow className="hover:bg-background">
                                        <TableCell colSpan={9} className="h-20">
                                            <div className="flex justify-center">
                                                {error}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                    :
                                    bookings.length > 0 ?
                                        bookings.map((booking) => (
                                            <TableRow key={booking.id}>
                                                <TableCell>{booking.owner.name}</TableCell>
                                                <TableCell>{booking.sneyyi.name}</TableCell>
                                                <TableCell>{booking.servicesCat}</TableCell>
                                                <TableCell>{booking.services}</TableCell>
                                                <TableCell>{booking.startingPrice}</TableCell>
                                                <TableCell>
                                                    {
                                                        new Date(booking.dateTime).getFullYear() + "/" +
                                                        String(new Date(booking.dateTime).getMonth() + 1).padStart(2, '0') + "/" +
                                                        String(new Date(booking.dateTime).getDate()).padStart(2, '0') + " " +
                                                        String(new Date(booking.dateTime).getHours()).padStart(2, '0') + ":" +
                                                        String(new Date(booking.dateTime).getMinutes()).padStart(2, '0')
                                                    }
                                                </TableCell>
                                                <TableCell>{booking.distance}</TableCell>
                                                <TableCell>{booking.status}</TableCell>
                                                <TableCell>
                                                    {
                                                        new Date(booking.created_at).getFullYear() + "/" +
                                                        String(new Date(booking.created_at).getMonth() + 1).padStart(2, '0') + "/" +
                                                        String(new Date(booking.created_at).getDate()).padStart(2, '0') + " " +
                                                        String(new Date(booking.created_at).getHours()).padStart(2, '0') + ":" +
                                                        String(new Date(booking.created_at).getMinutes()).padStart(2, '0')
                                                    }
                                                </TableCell>
                                            </TableRow>
                                        )) :
                                        <TableRow>
                                            <TableCell colSpan={9} className="h-20">
                                                <div className="flex justify-center">
                                                    No bookings available
                                                </div>
                                            </TableCell>
                                        </TableRow>
                            }
                        </TableBody>
                    </Table>
                    {error ? "" :
                        <Pagination className={"border-t"}>
                            <PaginationContent className={"md:gap-96"}>
                                <Button variant="link" className="disabled:text-white" onClick={() => handlePrevPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={loading || currentPage === 1}>
                                    <PaginationItem className="flex items-center">
                                        <PaginationPrevious className={"text-primary-foreground dark:text-primary"} /> {loading && (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                    </PaginationItem>
                                </Button>
                                <Button variant="link" className="disabled:text-white" onClick={() => handleNextPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={loading || bookings.length < itemsPerPage || currentPage >= totalPages}>
                                    <PaginationItem className="flex items-center">
                                        <PaginationNext className={"text-primary-foreground dark:text-primary"} /> {loading && (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                    </PaginationItem>
                                </Button>
                            </PaginationContent>
                        </Pagination>
                    }
                </div>
            </CardContent>
        </Card>
    );
}

export default Bookings;