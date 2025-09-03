import { useEffect, useState } from "react";
import CouponsActions from "./CouponsActions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { fetchFirestoreData, fetchTotalData, formatTimeSinceLastCheck, handleCacheClear, isCacheExpired } from "@/utils/firestoreUtils";
import { Ban, Pencil, Plus } from "lucide-react";
import { db } from "@/config/firebase";
import { collection } from "firebase/firestore";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import LoadingBar from "@/components/loading/LoadingBar";

const LOCAL_STORAGE_KEY_PREFIX = 'couponsDataPage';
const CACHE_EXPIRATION_TIME = 60 * 60 * 1000;

const Coupons = () => {
    const [coupons, setCoupons] = useState([]);
    const [totalCoupons, setTotalCoupons] = useState(0);
    const [loading, setLoading] = useState(true);
    const [lastDoc, setLastDoc] = useState(null); // To keep track of the last document fetched
    const [firstDoc, setFirstDoc] = useState(null); // To keep track of the first document fetched
    const [goNext, setGoNext] = useState(true) // Flag to indicate if we should go for next page or not.
    const [goPrev, setGoPrev] = useState(false) // Flag to indicate if we should go for prev page or not.
    const [currentPage, setCurrentPage] = useState(1); // Current page
    const itemsPerPage = 5; // Number of items to fetch per page
    const [error, setError] = useState(null);
    const [cachedData, setCachedData] = useState(true);
    const [lastCheck, setLastCheck] = useState("")
    const totalPages = Math.ceil(totalCoupons / itemsPerPage);

    const couponsCollectionRef = collection(db, "coupons");

    useEffect(() => {
        setError();

        // Check if data for the current page is available in local storage
        const cachedCoupons = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}${currentPage}`);
        if (cachedCoupons && JSON.parse(cachedCoupons).data.length && !isCacheExpired(JSON.parse(cachedCoupons), CACHE_EXPIRATION_TIME)) {
            setCoupons(JSON.parse(cachedCoupons).data);
            setLoading(false);
            setLastCheck(formatTimeSinceLastCheck(JSON.parse(cachedCoupons).timestamp))
        } else {
            // this is a function to fetch data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchFirestoreData(
                "coupons", couponsCollectionRef, "created_at", "desc", itemsPerPage, currentPage, goNext, goPrev, lastDoc,
                setLastDoc, firstDoc, setFirstDoc, setLoading, setError, LOCAL_STORAGE_KEY_PREFIX, setCoupons, setCurrentPage, null, null
            )
            setLastCheck(formatTimeSinceLastCheck(Date.now()))
        }
    }, [currentPage, cachedData])

    // Effect hook to fetch total number of Coupons
    useEffect(() => {
        // Check if data for total number of data is available in local storage
        const cachedTotalCoupons = localStorage.getItem(`couponsDataPageTotal`);
        if (cachedTotalCoupons && !isCacheExpired(JSON.parse(cachedTotalCoupons), CACHE_EXPIRATION_TIME)) {
            setTotalCoupons(JSON.parse(cachedTotalCoupons).data);
        } else {
            // this is a function to fetch total data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchTotalData(couponsCollectionRef, setTotalCoupons, "couponsDataPageTotal", null, null)
        }
    }, [cachedData]);

    return (
        <Card className="border-transparent md:border-border">
            <CardHeader className="p-0 md:p-6">
                <CardTitle className="flex">
                    <Button size="sm" variant="link" className="text-xl sm:text-2xl text-primary-foreground dark:text-primary px-0 mr-auto"
                        onClick={() => handleCacheClear(LOCAL_STORAGE_KEY_PREFIX, setCurrentPage, setCachedData, cachedData)}>Coupons List {totalCoupons}</Button>
                    <CouponsActions message={<Button variant="secondary" className="font-bold">Add Coupon <Plus /></Button>} setCoupons={setCoupons} setTotalCoupons={setTotalCoupons}
                        totalCoupons={totalCoupons} setCurrentPage={setCurrentPage} totalPages={totalPages} />
                </CardTitle>
                <CardDescription>Last Check : {lastCheck}</CardDescription>
            </CardHeader>
            <CardContent className="mt-5 md:mt-0 p-0 md:p-6">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-secondary text-[15px] h-14">
                            <TableHead className="font-bold">Title</TableHead>
                            <TableHead className="font-bold">Solde</TableHead>
                            <TableHead className="font-bold">Expiration Date</TableHead>
                            <TableHead className="font-bold">Agency</TableHead>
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
                                <TableCell colSpan={5} className="h-20">
                                    <div className="flex justify-center">
                                        {error}
                                    </div>
                                </TableCell>
                            </TableRow>
                            : coupons.length > 0 ?
                                coupons.map((coupon, index) => (
                                    <TableRow key={coupon.id}>
                                        <TableCell>{coupon.title}</TableCell>
                                        <TableCell>{coupon.solde}</TableCell>
                                        <TableCell>
                                            {
                                                new Date(coupon.expirationDate.seconds * 1000).getFullYear() + "/" +
                                                String(new Date(coupon.expirationDate.seconds * 1000).getMonth() + 1).padStart(2, '0') + "/" +
                                                String(new Date(coupon.expirationDate.seconds * 1000).getDate()).padStart(2, '0') + " " +
                                                String(new Date(coupon.expirationDate.seconds * 1000).getHours()).padStart(2, '0') + ":" +
                                                String(new Date(coupon.expirationDate.seconds * 1000).getMinutes()).padStart(2, '0')
                                            }
                                        </TableCell>
                                        <TableCell>{coupon.agencyId ? coupon.agencyId : <Ban />}</TableCell>
                                        <TableCell>
                                            {
                                                new Date(coupon.created_at.seconds * 1000).getFullYear() + "/" +
                                                String(new Date(coupon.created_at.seconds * 1000).getMonth() + 1).padStart(2, '0') + "/" +
                                                String(new Date(coupon.created_at.seconds * 1000).getDate()).padStart(2, '0') + " "
                                            }
                                        </TableCell>
                                        <TableCell>
                                            <CouponsActions message={<Button size="icon" variant="link" className="font-bold"><Pencil /></Button>} setCoupons={setCoupons} setTotalCoupons={setTotalCoupons}
                                                totalCoupons={totalCoupons} currentPage={currentPage} totalPages={totalPages} coupon={coupon} />
                                        </TableCell>
                                    </TableRow>
                                )) :
                                <TableRow>
                                    <TableCell colSpan={7} className="h-20">
                                        <div className="flex justify-center">
                                            No coupons available
                                        </div>
                                    </TableCell>
                                </TableRow>
                        }
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

export default Coupons