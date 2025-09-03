import { useEffect, useState } from "react";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { addDoc, collection, deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db } from "@/config/firebase";


const CouponsActions = ({ message, coupon, setCoupons, setTotalCoupons, totalCoupons, currentPage, setCurrentPage, totalPages }) => {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [title, setTitle] = useState("")
    const [solde, setSolde] = useState("")
    const [expirationDate, setExpirationDate] = useState("")
    const [forOneAgency, setForOneAgency] = useState(false)
    const [agencyId, setAgencyId] = useState("")

    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { toast } = useToast()

    const couponsCollectionRef = collection(db, 'coupons');

    useEffect(() => {
        if (coupon) {
            setTitle(coupon.title);
            setSolde(coupon.solde.toString())
            const date = new Date(coupon.expirationDate.seconds * 1000);
            const formattedDate = formatDateToLocal(date);
            setExpirationDate(formattedDate)
            if (coupon.agencyId !== "" && coupon.agencyId !== null) {
                setForOneAgency(true)
                setAgencyId(coupon.agencyId)
            }
        }
    }, [])

    const formatDateToLocal = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim() || !solde.trim() || !expirationDate.trim()) {
            setErrors({
                titleError: !title.trim() && "Please enter coupon title.",
                soldeError: !solde.trim() && "Please enter the solde.",
                expirationDateError: !expirationDate.trim() && "Please enter the expiration Date.",
            });
            return;
        }
        if (forOneAgency) {
            if (!agencyId.trim()) {
                setErrors({
                    agencyIdError: !agencyId.trim() && "Please enter the agency Id.",
                });
                return;
            }
        }
        if (solde > 100 || solde < 0) {
            setErrors({
                soldeError: "Please enter a valid Solde"
            });
            return;
        }
        setIsSubmitting(true);
        if (coupon) await editCoupon();
        else await createCoupon();
    }

    const createCoupon = async () => {
        try {
            const now = new Date().getTime();
            await setDoc(doc(db, "coupons", title.trim() + "-" + now), {
                id: title.trim() + "-" + now,
                title: title.trim() + "-" + now,
                solde: parseInt(solde, 10),
                expirationDate: new Date(expirationDate),
                agencyId: forOneAgency ? agencyId.trim() : null,
                created_at: serverTimestamp()
            })
            // Prepare data for cache update
            const newCouponData = {
                id: title.trim() + "-" + now,
                title: title.trim() + "-" + now,
                solde: parseInt(solde, 10),
                expirationDate: { seconds: Math.floor(new Date(expirationDate).getTime() / 1000) },
                agencyId: forOneAgency ? agencyId.trim() : null,
                created_at: { seconds: Math.floor(new Date().getTime() / 1000) }
            };

            // Retrieve existing cached data
            const cachedData = localStorage.getItem('couponsDataPage1');
            let cachedDataArray = [];
            if (cachedData) {
                cachedDataArray = JSON.parse(cachedData).data;
            }

            // Prepend the new data to the existing cached data
            const updatedCachedData = {
                timestamp: Date.now(),
                data: [newCouponData, ...cachedDataArray] // Insert at the beginning
            };

            // Update the cache with the combined data
            localStorage.setItem('couponsDataPage1', JSON.stringify(updatedCachedData));
            setCoupons(updatedCachedData.data);
            localStorage.setItem(`couponsDataPageTotal`, JSON.stringify({ timestamp: Date.now(), data: totalCoupons + 1 }));
            setTotalCoupons(totalCoupons + 1);
            setCurrentPage(1)

            // Reset form fields and states
            resetFormFields();
            toast({ title: "Coupon created successfully." })
            setDialogOpen(false)
        } catch (error) {
            console.error("Error Creating Coupon : ", error);
            setErrors({ submitError: "Error creating Coupon" });
            toast({ title: "Error creating Coupon.", variant: "destructive" })
        } finally {
            setIsSubmitting(false)
        }
    }

    const editCoupon = async () => {
        try {
            // Update the coupon in Firestore
            const couponDocRef = doc(couponsCollectionRef, coupon.id);
            await updateDoc(couponDocRef, {
                solde: parseInt(solde, 10),
                expirationDate: new Date(expirationDate),
                agencyId: forOneAgency ? agencyId.trim() : null,
            });
            // Update the coupon in the cache
            const cachedData = localStorage.getItem(`couponsDataPage${currentPage}`);
            let cachedDataArray = [];
            if (cachedData) {
                cachedDataArray = JSON.parse(cachedData).data;
                const updatedIndex = cachedDataArray.findIndex((cachedCoupon) => cachedCoupon.id === coupon.id);
                if (updatedIndex !== -1) {
                    cachedDataArray[updatedIndex] = {
                        id: coupon.id,
                        title: coupon.title,
                        solde: parseInt(solde, 10),
                        expirationDate: { seconds: Math.floor(new Date(expirationDate).getTime() / 1000) },
                        agencyId: forOneAgency ? agencyId.trim() : null,
                        created_at: coupon.created_at
                    };
                }
                localStorage.setItem(`couponsDataPage${currentPage}`, JSON.stringify({ timestamp: Date.now(), data: cachedDataArray }));
                setCoupons(cachedDataArray);
            }
            toast({ title: "coupon updated successfully." })
        } catch (error) {
            console.error("Error Updating Coupon : ", error);
            setErrors({ submitError: "Error Updating Coupon" });
            toast({ title: "Error Updating Coupon.", variant: "destructive" })
        } finally {
            setIsSubmitting(false)
        }
    }

    const deleteCoupon = async () => {
        setIsSubmitting(true);
        try {
            // // Step 1: Delete coupon document from Firestore collection
            const couponDocRef = doc(couponsCollectionRef, coupon.id);
            await deleteDoc(couponDocRef);
            localStorage.setItem(`couponsDataPageTotal`, JSON.stringify({ timestamp: Date.now(), data: totalCoupons - 1 }));
            setTotalCoupons(totalCoupons - 1);

            // Step 2: Update the cache
            const cachedData = JSON.parse(localStorage.getItem(`couponsDataPage${currentPage}`));
            if (cachedData && cachedData.data) {
                // Find index of the coupon in cached data
                const index = cachedData.data.findIndex(item => item.id === coupon.id);
                if (index !== -1) {
                    // Remove the coupon from the array
                    cachedData.data.splice(index, 1);
                    // // Update the cache
                    localStorage.setItem(`couponsDataPage${currentPage}`, JSON.stringify(cachedData));
                    setCoupons(cachedData.data);
                }
            }
            toast({ title: "coupon deleted successfully." })
        } catch (error) {
            toast({ variant: "destructive", title: "Error deleting coupon." })
            console.error('Error deleting coupon:', error);
        } finally {
            setIsSubmitting(false);
        }
    }

    const resetFormFields = () => {
        setTitle("");
        setSolde('');
        setExpirationDate('');
        setForOneAgency(false)
        setAgencyId(null);
        setErrors([]);
    };

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
                {message}
            </DialogTrigger>
            <DialogContent>
                <DialogHeader className="mb-3">
                    <DialogTitle className="flex items-center">{coupon ? "Update Coupon" : "Add New Coupon"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleFormSubmit}>
                    <div className="flex flex-col md:flex-row gap-4 md:gap-3 mb-4">
                        <div className="w-full relative">
                            <Label htmlFor="title" className="absolute -top-1.5 left-3 bg-card">Coupon Title</Label>
                            <Input type="text" id="title" placeholder="Title" className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0 ${errors.titleError && "border-destructive"}`}
                                value={title} onChange={(e) => setTitle(e.target.value)} required disabled={coupon} />
                            {errors.titleError && <span className="text-destructive">{errors.titleError}</span>}
                        </div>
                        <div className="w-full relative">
                            <Label htmlFor="solde" className="absolute -top-1.5 left-3 bg-card">Coupon Solde</Label>
                            <Input type="number" id="solde" placeholder="Solde" className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0 ${errors.soldeError && "border-destructive"}`}
                                value={solde} onChange={(e) => setSolde(e.target.value)} required min={1} max={100} />
                            {errors.soldeError && <span className="text-destructive">{errors.soldeError}</span>}
                        </div>
                    </div>
                    <div className="relative mb-4">
                        <Label htmlFor="expiration-date" className="absolute -top-1.5 left-3 bg-card">Expiration Date</Label>
                        <Input type="datetime-local" id="expiration-date" value={expirationDate} onChange={(e) => setExpirationDate(e.target.value)} required
                            className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0 ${errors.titleError && "border-destructive"}`} />
                    </div>
                    <div className="w-full flex items-center space-x-2 mb-4">
                        <Label htmlFor="show">Coupon for one agency</Label>
                        <Checkbox className="h-5 w-5" id="show" checked={forOneAgency} onCheckedChange={(v) => { ; setForOneAgency(!forOneAgency); if (v === false) setAgencyId("") }} />
                    </div>
                    {forOneAgency &&
                        <div className="relative mb-4">
                            <Label htmlFor="agencyId" className="absolute -top-1.5 left-3 bg-card">Agency Id</Label>
                            <Input type="text" id="agencyId" value={agencyId} onChange={(e) => setAgencyId(e.target.value)} placeholder="ID" required
                                className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0 ${errors.titleError && "border-destructive"}`} />
                        </div>
                    }

                    {errors.submitError && <span className="text-destructive text-center">{errors.submitError}</span>}
                    <DialogFooter className="flex-col sm:justify-between">
                        {coupon !== null && coupon !== undefined &&
                            <Button size="icon" variant="destructive" className="w-full mb-4 sm:mb-0" type="button" disabled={isSubmitting} onClick={() => deleteCoupon()}>
                                <Trash /> {isSubmitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            </Button>
                        }
                        <Button className="w-full mb-4 sm:mb-0" type="submit" disabled={isSubmitting} >Save {isSubmitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />} </Button>
                        <DialogClose asChild>
                            <Button type="button" variant="secondary" className="w-full">
                                Close
                            </Button>
                        </DialogClose>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default CouponsActions;