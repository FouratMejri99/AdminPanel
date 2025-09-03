import { useEffect, useState } from "react";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { db } from "@/config/firebase";
import { doc, serverTimestamp, Timestamp, updateDoc } from "firebase/firestore";

const SubscriptionsActions = ({ message, subscription, agencyId, currentPage, setSubscriptions }) => {
    const [dialogOpen, setDialogOpen] = useState(false);

    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { toast } = useToast()

    const handleFormSubmit = async () => {
        console.log("hello world")
    }

    const handleStatusChange = async () => {
        if (subscription.status === "Pending") {
            setIsSubmitting(true);
            try {
                const subscriptionDocRef = doc(db, `agencies/${agencyId}/subscriptions/${subscription.id}`);
                const currentDate = new Date();
                const endDateValue = new Date(currentDate);
                endDateValue.setMonth(endDateValue.getMonth() + subscription.periode);
                await updateDoc(subscriptionDocRef, {
                    status: "Active",
                    startDate: serverTimestamp(),
                    endDate: Timestamp.fromDate(endDateValue)
                });

                // Update the coupon in the cache
                const cachedData = localStorage.getItem(`${agencyId}subscriptionpage${currentPage}`);
                let cachedDataArray = [];
                if (cachedData) {
                    cachedDataArray = JSON.parse(cachedData).data;
                    const updatedIndex = cachedDataArray.findIndex((cachedSubscriptions) => cachedSubscriptions.id === subscription.id);
                    if (updatedIndex !== -1) {
                        cachedDataArray[updatedIndex] = {
                            id: subscription.id,
                            agency: subscription.agency,
                            features: subscription.features,
                            created_at: subscription.created_at,
                            maxClients: subscription.maxClients,
                            maxStaff: subscription.maxStaff,
                            name: subscription.name,
                            periode: subscription.periode,
                            plan: subscription.plan,
                            price: subscription.price,
                            status: "Active",
                            startDate: { seconds: Math.floor(currentDate.getTime() / 1000) },
                            endDate: { seconds: Math.floor(endDateValue.getTime() / 1000) },
                        }
                    }
                    localStorage.setItem(`${agencyId}subscriptionpage${currentPage}`, JSON.stringify({ timestamp: Date.now(), data: cachedDataArray }));
                    setSubscriptions(cachedDataArray)
                }
                toast({ title: "Subscription Status Updated." })
            } catch (error) {
                console.error("error : ", error)
                toast({ title: "Subscription Status Update failure.", variant: "destructive" })
            } finally {
                setIsSubmitting(false);
            }
        }
    }
    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
                {message}
            </DialogTrigger>
            <DialogContent>
                <DialogHeader className="mb-3">
                    <DialogTitle className="flex items-center">Subscription Setting</DialogTitle>
                    <div>
                        <div className="mt-5 md:flex md:justify-between md:items-center">
                            <div>
                                <span className="text-lg font-semibold">Subscription Status: </span> {subscription.status}
                            </div>

                            <Button size="sm" variant={subscription.status === "Active" ? "destructive" : ""} disabled={isSubmitting} onClick={() => handleStatusChange()}>
                                {subscription.status === "Pending" ? "Activate Subscription" : subscription.status === "Active" ? "Suspend Subscription" : ""}
                                {isSubmitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            </Button>
                        </div>
                    </div>
                    {errors.statusError && <span className="text-destructive text-center">{errors.statusError}</span>}
                    {/* <form onSubmit={handleFormSubmit}>
                        <DialogFooter className="flex-col sm:justify-between">
                            <Button className="w-full mb-4 sm:mb-0" type="submit" disabled={isSubmitting} >Save {isSubmitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />} </Button>
                            <DialogClose asChild>
                                <Button type="button" variant="secondary" className="w-full">
                                    Close
                                </Button>
                            </DialogClose>
                        </DialogFooter>
                    </form> */}
                </DialogHeader>
            </DialogContent>
        </Dialog>
    );
}

export default SubscriptionsActions;