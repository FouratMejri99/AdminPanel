import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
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
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";
import { collection, doc, updateDoc } from "firebase/firestore";
import { db } from "@/config/firebase";

const Settings = ({ client, status, setStatus, setClient }) => {
    const [dialogOpen, setDialogOpen] = useState(false);

    const [loading, setLoading] = useState(false)

    const { toast } = useToast()

    const usersCollectionRef = collection(db, 'users');

    const handleUpdate = async () => {
        setLoading(true);
        try {
            const userDocRef = doc(usersCollectionRef, client.id);
            await updateDoc(userDocRef, {
                status: status,
            });

            const cachedtotalStatusfrom = JSON.parse(localStorage.getItem("handymanDataPageTotal" + client.status));
            if (cachedtotalStatusfrom)
                localStorage.setItem("handymanDataPageTotal" + client.status, JSON.stringify({ timestamp: Date.now(), data: cachedtotalStatusfrom.data - 1 }))

            const cachedtotalStatusto = JSON.parse(localStorage.getItem("handymanDataPageTotal" + status));
            if (cachedtotalStatusto)
                localStorage.setItem("handymanDataPageTotal" + status, JSON.stringify({ timestamp: Date.now(), data: cachedtotalStatusto.data + 1 }))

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
                            cachedData.data[updatedIndex].status = status;
                            localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), data: cachedData.data[updatedIndex] }));
                        }
                    }
                }
            });

            setClient(prevClient => ({ ...prevClient, status: status }));
            setDialogOpen(false)
            toast({ title: "User Status Updated successfully.", description: status })
        } catch (error) {
            console.error("error updating user status: ", error)
            toast({ title: "error updating user status.", variant: "destructive" })
        } finally {
            setLoading(false);
        }
    }

    return (
        <Card className="rounded-xl">
            <CardHeader className="relative">
                <CardTitle className="absolute -top-3 left-3">Settings</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <h3 className="text-2xl">Account Status :</h3>
                        <span className="text-muted-foreground">Current Status :</span> <span className="underline">{client.status}</span>
                    </div>
                    <RadioGroup defaultValue={status} className="col-span-2 border p-5 bg-muted dark:bg-muted rounded-lg" onValueChange={(value) => setStatus(value)}>
                        <div className="flex items-center space-x-2 mb-3">
                            <RadioGroupItem value="APPROVED" id="APPROVED" />
                            <Label htmlFor="APPROVED">Account Approved</Label>
                        </div>
                        <div className="flex items-center space-x-2 mb-3">
                            <RadioGroupItem value="OPENED" id="OPENED" />
                            <Label htmlFor="OPENED">Account Opened</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="REJECTED" id="REJECTED" />
                            <Label htmlFor="REJECTED">Account Rejected</Label>
                        </div>
                    </RadioGroup>
                </div>
                <div className="text-right mt-4">
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger className={`bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 rounded-md disabled:pointer-events-none disabled:opacity-50`}
                            disabled={status === client.status}>
                            Save Changes
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Are you absolutely sure?</DialogTitle>
                                <DialogDescription>
                                    This action will Change this account Status from {client.status} to {status}.
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="sm:justify-start">
                                <DialogClose asChild>
                                    <Button type="button" variant="secondary">
                                        Close
                                    </Button>
                                </DialogClose>
                                <Button size="sm" onClick={() => handleUpdate()} disabled={loading}>Confirm {loading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </CardContent>
        </Card>
    );
}

export default Settings;