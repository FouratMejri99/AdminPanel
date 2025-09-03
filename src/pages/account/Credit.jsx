import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Check, Loader2, PencilLine, X } from "lucide-react";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { useToast } from "@/components/ui/use-toast";


import { db } from "@/config/firebase";
import { collection, addDoc, serverTimestamp, updateDoc, doc } from "firebase/firestore";
import { fetchFirestoreData, fetchTotalData, handleCacheClear, handleNextPage, handlePrevPage, isCacheExpired } from "@/utils/firestoreUtils"
import LoadingBar from "@/components/loading/LoadingBar";
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import CreditChart from "./CreditChart";

const Credit = ({ client, setClient }) => {
    const [paid, setPaid] = useState("");
    const [paidError, setPaidError] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("Cache");
    const [addPayment, setAddPayment] = useState(false)
    const [dialogOpen, setDialogOpen] = useState(false);
    const [loading, setLoading] = useState(false)

    const [paymentHistory, setPaymentHistory] = useState([]);
    const itemsPerPage = 5; // Number of items to fetch per page
    const [currentPage, setCurrentPage] = useState(1); // Current page
    const [goNext, setGoNext] = useState(true) // Flag to indicate if we should go for next page or not.
    const [goPrev, setGoPrev] = useState(false) // Flag to indicate if we should go for prev page or not.
    const [lastDoc, setLastDoc] = useState(null); // To keep track of the last document fetched
    const [firstDoc, setFirstDoc] = useState(null); // To keep track of the first document fetched
    const [cachedData, setCachedData] = useState(true);

    const [paymentHistoryLoading, setPaymentHistoryLoading] = useState(false);
    const [error, setError] = useState(null);





    const paymentHistory_LOCAL_STORAGE_KEY_PREFIX = client.id + 'paymentHistoryDataPage';
    const paymentHistory_CACHE_EXPIRATION_TIME = 60 * 60 * 1000;

    const usersCollectionRef = collection(db, 'users');
    const paymentHistoryRef = collection(db, 'paymentHistory');
    const { toast } = useToast()

    useEffect(() => {
        setError();

        // Check if data for the current page is available in local storage
        const cachedpaymentHistory = localStorage.getItem(`${paymentHistory_LOCAL_STORAGE_KEY_PREFIX}${currentPage}`);
        if (cachedpaymentHistory && JSON.parse(cachedpaymentHistory).data.length && !isCacheExpired(JSON.parse(cachedpaymentHistory), paymentHistory_CACHE_EXPIRATION_TIME)) {
            setPaymentHistory(JSON.parse(cachedpaymentHistory).data);
            setPaymentHistoryLoading(false);
        } else {
            // this is a function to fetch data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchFirestoreData(
                "paymentHistory", paymentHistoryRef, "created_At", "desc", itemsPerPage, currentPage, goNext, goPrev, lastDoc,
                setLastDoc, firstDoc, setFirstDoc, setPaymentHistoryLoading, setError, paymentHistory_LOCAL_STORAGE_KEY_PREFIX, setPaymentHistory, setCurrentPage, "user_id", client.id
            )
        }
    }, [currentPage, cachedData])

    const [totalPaymentHistory, setTotalPaymentHistory] = useState(0);

    // Effect hook to fetch total number of Payment History
    useEffect(() => {
        // Check if data for total number of data is available in local storage
        const cachedtotalPaymentHistory = localStorage.getItem(paymentHistory_LOCAL_STORAGE_KEY_PREFIX + `Total`);
        if (cachedtotalPaymentHistory && !isCacheExpired(JSON.parse(cachedtotalPaymentHistory), paymentHistory_CACHE_EXPIRATION_TIME)) {
            setTotalPaymentHistory(JSON.parse(cachedtotalPaymentHistory).data);
        } else {
            // this is a function to fetch total data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            fetchTotalData(paymentHistoryRef, setTotalPaymentHistory, paymentHistory_LOCAL_STORAGE_KEY_PREFIX + `Total`)
        }
    }, [cachedData]);

    // Calculate total number of pages
    const totalPages = Math.ceil(totalPaymentHistory / itemsPerPage);

    const checkPayemnt = () => {
        if (!paid.trim().length) { setPaidError("This field canot be empty"); return; }
        if (paid > client.credit) { setPaidError("Paiment canot be greater than the credit"); return; }
        setPaidError("")
        setDialogOpen(true)
    }

    const savePaymentHistory = async () => {
        setLoading(true);

        if (await updateUserCredit() === false)
            return
        try {
            const docRef = await addDoc(paymentHistoryRef, {
                amount: paid,
                paymentMethod: paymentMethod,
                created_At: serverTimestamp(),
                user_id: client.id
            })

            // Get the ID of the created document
            const docId = docRef.id;
            // Prepare data for cache update
            const currentTime = new Date().getTime();
            // Convert milliseconds to seconds (divide by 1000)
            const seconds = Math.floor(currentTime / 1000);
            // Calculate the approximate nanoseconds (remainder after converting to seconds)
            const nanoseconds = (currentTime % 1000) * 1000000;
            const newPaymentHistoryData = {
                id: docId,
                amount: paid,
                paymentMethod: paymentMethod,
                created_At: { seconds: seconds, nanoseconds: nanoseconds },
                user_id: client.id
            };

            // Retrieve existing cached data
            const cachedData = localStorage.getItem(paymentHistory_LOCAL_STORAGE_KEY_PREFIX + '1');
            let cachedDataArray = [];
            if (cachedData) {
                cachedDataArray = JSON.parse(cachedData).data;
            }
            // Prepend the new payment hystory data to the existing cached data
            const updatedCachedData = {
                timestamp: Date.now(),
                data: [newPaymentHistoryData, ...cachedDataArray] // Insert at the beginning
            };
            // Update the cache with the combined data
            localStorage.setItem(paymentHistory_LOCAL_STORAGE_KEY_PREFIX + '1', JSON.stringify(updatedCachedData));
            setPaymentHistory(updatedCachedData.data);
            setTotalPaymentHistory(totalPaymentHistory + 1);
            setCurrentPage(1)

            setDialogOpen();
            setAddPayment();
            setPaid("");
            toast({ title: "Payment successfully saved!" })
        } catch (error) {
            console.error('Error saving payment history:', error)
            toast({ title: "Error saving payment history.", variant: "destructive" })
        } finally {
            setLoading(false);
        }
    }

    const updateUserCredit = async () => {
        let result = true;
        try {
            const userDocRef = doc(usersCollectionRef, client.id);
            const credit = parseFloat((client.credit - paid).toFixed(2))
            await updateDoc(userDocRef, {
                credit: credit,
            });

            let keys = [];
            for (let i = 0; i < localStorage.length; i++) {
                keys.push(localStorage.key(i));
            }
            keys.map(key => {
                if (key.startsWith("handymanDataPage")) {
                    const cachedData = JSON.parse(localStorage.getItem(key));
                    if (Array.isArray(cachedData.data)) {
                        const updatedIndex = cachedData.data.findIndex((cachedUser) => cachedUser.id === client.id);
                        if (updatedIndex !== -1) {
                            cachedData.data[updatedIndex].credit = credit;
                            localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), data: cachedData.data[updatedIndex] }));
                        }
                    }
                }
            });

            setClient(prevClient => ({ ...prevClient, credit: credit }));

        } catch (error) {
            result = false
            console.error("Error updating user credit ", error)
            toast({ title: "Error updating user credit.", variant: "destructive" })
            throw error;
        }
        return result
    }


    return (
        <>
            <div className="lg:flex gap-4">
                <div className="lg:w-6/12 mb-5 lg:mb-0">
                    <CreditChart client={client} />
                </div>
                <div className="w-full">
                    <Card className="rounded-xl">
                        <CardHeader>
                            <CardTitle>Current Credit: {client.credit} / <span className="text-primary">100DT</span></CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-end gap-10 mb-5">
                                <Label htmlFor="credit" className="text-lg">Credit</Label>
                                <Input type="text" id="credit" placeholder="Credit" className="border-y-0 border-x-0 border-b text-xl" value={client.credit} readOnly />
                            </div>
                            <div className={`flex ${paidError ? "items-center" : "items-end"}  gap-10`}>
                                <Label htmlFor="paid" className="text-lg">Paid</Label>
                                <div className="w-full relative">
                                    <Input type="number" step="0.01" min="0" max={client.credit} id="paid" placeholder="0 DT" className="border-y-0 border-x-0 border-b text-xl" value={paid}
                                        onChange={(e) => setPaid(e.target.value)} disabled={!addPayment} />
                                    {paidError && <span className="text-destructive">{paidError}</span>}
                                    {client.credit > 0 ?
                                        !addPayment ?
                                            <Button size="icon" variant="outline" className="absolute top-0 right-0" onClick={() => setAddPayment(!addPayment)}><PencilLine /></Button>
                                            :
                                            <>
                                                <Button size="icon" className="absolute top-0 right-16 bg-foreground hover:bg-foreground/90 text-secondary"
                                                    onClick={() => { setAddPayment(!addPayment); setPaid("") }}><X /></Button>
                                                <Button size="icon" className="absolute top-0 right-0" onClick={() => checkPayemnt()}><Check /></Button>
                                            </>
                                        :
                                        ""
                                    }
                                </div>
                            </div>

                            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>confirm payment ?</DialogTitle>
                                        <DialogDescription>
                                            You will reduce {paid}DT to the credit of this customer.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div>
                                        Chose Payment methode
                                        <RadioGroup defaultValue={paymentMethod} className="mt-5 flex" onValueChange={(value) => setPaymentMethod(value)}>
                                            <div className="flex items-center space-x-2">
                                                <RadioGroupItem value="Cache" id="cache" />
                                                <Label htmlFor="cache">Cache</Label>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <RadioGroupItem value="Post" id="Post" />
                                                <Label htmlFor="Post">Post</Label>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <RadioGroupItem value="V.B" id="VB" />
                                                <Label htmlFor="VB">V.B</Label>
                                            </div>
                                        </RadioGroup>
                                    </div>
                                    <DialogFooter className="sm:justify-start">
                                        <DialogClose asChild>
                                            <Button type="button" variant="secondary">
                                                Close
                                            </Button>
                                        </DialogClose>
                                        <Button size="sm" onClick={() => savePaymentHistory()} disabled={loading}>Confirm Payment {loading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}</Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </CardContent>
                    </Card>

                    <CardTitle className="mt-5">
                        <Button size="sm" variant="link" className="text-xl sm:text-2xl text-primary-foreground dark:text-primary"
                            onClick={() => handleCacheClear(paymentHistory_LOCAL_STORAGE_KEY_PREFIX, setCurrentPage, setCachedData, cachedData)}>
                            Payment History {totalPaymentHistory > 0 ? "(" + totalPaymentHistory + ")" : ""}
                        </Button>
                    </CardTitle>
                    <Table className="mt-5">
                        <TableHeader >
                            <TableRow className="bg-foreground hover:bg-foreground ">
                                <TableHead className="text-primary rounded-l-xl">Amount</TableHead>
                                <TableHead className="text-primary">Date</TableHead>
                                <TableHead className="text-primary rounded-r-xl">Payment Method</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow className="p-5">
                                <TableCell colSpan="3" className="p-2"></TableCell>
                            </TableRow>
                        </TableBody>
                        <TableBody className="border">
                            {paymentHistoryLoading ? ( // Render loading screen if loading state is true
                                <TableRow className="hover:bg-background">
                                    <TableCell colSpan={5} className="h-20">
                                        <div className="flex justify-center">
                                            <LoadingBar className={"w-1/2 "} />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) :
                                error ?
                                    <TableRow className="hover:bg-background">
                                        <TableCell colSpan={3} className="h-20">
                                            <div className="flex justify-center">
                                                {error}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                    :
                                    paymentHistory.length > 0 ?
                                        paymentHistory.map((paymentHistory, index) => (
                                            <TableRow key={index}>
                                                <TableCell>{paymentHistory.amount} DT</TableCell>
                                                <TableCell>{new Date(paymentHistory.created_At.seconds * 1000).toLocaleString()}</TableCell>
                                                <TableCell>{paymentHistory.paymentMethod}</TableCell>
                                            </TableRow>
                                        )) :
                                        <TableRow>
                                            <TableCell colSpan={3} className="h-20">
                                                <div className="flex justify-center">
                                                    No Payment History available
                                                </div>
                                            </TableCell>
                                        </TableRow>
                            }
                        </TableBody>
                    </Table>
                    {error || totalPaymentHistory <= itemsPerPage ? "" :
                        <Pagination className={"border-t"}>
                            <PaginationContent className={"gap-96"}>
                                <Button variant="link" className="disabled:text-white" onClick={() => handlePrevPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={paymentHistoryLoading || currentPage === 1}>
                                    <PaginationItem className="flex items-center">
                                        <PaginationPrevious className={"text-primary-foreground dark:text-primary"} /> {loading && (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                    </PaginationItem>
                                </Button>
                                <Button variant="link" className="disabled:text-white" onClick={() => handleNextPage(currentPage, setCurrentPage, setGoNext, setGoPrev)} disabled={paymentHistoryLoading || paymentHistory.length < itemsPerPage || currentPage >= totalPages}>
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
            </div>
        </>
    );
}

export default Credit;