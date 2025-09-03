import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea"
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
import { Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { Camera } from "lucide-react";


import { collection, doc, updateDoc } from "firebase/firestore";
import { db } from "@/config/firebase";

const General = ({ client, status, setStatus, setClient }) => {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [loading, setLoading] = useState(false)
    const [statusMessage, setSatetusMessage] = useState("BLOCKED")

    const usersCollectionRef = collection(db, 'users');

    const { toast } = useToast()



    const handleBlock = (blocked) => {
        setDialogOpen(true)
        if (status === "BLOCKED") {
            setSatetusMessage("APPROVED")
        } else {
            setSatetusMessage("BLOCKED")
        }
    }

    const handleUpdate = async () => {
        setLoading(true);
        try {
            const userDocRef = doc(usersCollectionRef, client.id);
            await updateDoc(userDocRef, {
                status: statusMessage,
            });

            const cachedtotalStatusfrom = JSON.parse(localStorage.getItem("handymanDataPageTotal" + client.status));
            if (cachedtotalStatusfrom)
                localStorage.setItem("handymanDataPageTotal" + client.status, JSON.stringify({ timestamp: Date.now(), data: cachedtotalStatusfrom.data - 1 }))

            const cachedtotalStatusto = JSON.parse(localStorage.getItem("handymanDataPageTotal" + statusMessage));
            if (cachedtotalStatusto)
                localStorage.setItem("handymanDataPageTotal" + statusMessage, JSON.stringify({ timestamp: Date.now(), data: cachedtotalStatusto.data + 1 }))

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
                            cachedData.data[updatedIndex].status = statusMessage;
                            localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), data: cachedData.data[updatedIndex] }));
                        }
                    }
                }
            });

            setClient(prevClient => ({ ...prevClient, status: statusMessage }));
            setStatus(statusMessage)
            setDialogOpen(false)
            toast({ title: "User Status Updated successfully.", description: statusMessage })
        } catch (error) {
            console.error("error updating user status: ", error)
            toast({ title: "error updating user status.", variant: "destructive" })
        } finally {
            setLoading(false);
        }
    }

    const handleDelete = async () => {
        setLoading(true);
        try {
            const userDocRef = doc(usersCollectionRef, client.id);
            await updateDoc(userDocRef, {
                status: client.status === "DELETED" ? "OPENED" : "DELETED",
                isDeleted: client.status === "DELETED" ? false : true
            });

            const cachedtotalStatusfrom = JSON.parse(localStorage.getItem("handymanDataPageTotal" + client.status));
            if (cachedtotalStatusfrom)
                localStorage.setItem("handymanDataPageTotal" + client.status, JSON.stringify({ timestamp: Date.now(), data: cachedtotalStatusfrom.data - 1 }))

            const toStatus = client.status === "DELETED" ? "OPENED" : "DELETED"
            const cachedtotalStatusto = JSON.parse(localStorage.getItem("handymanDataPageTotal" + toStatus));
            if (cachedtotalStatusto)
                localStorage.setItem("handymanDataPageTotal" + toStatus, JSON.stringify({ timestamp: Date.now(), data: cachedtotalStatusto.data + 1 }))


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
                            cachedData.data[updatedIndex].status = client.status === "DELETED" ? "OPENED" : "DELETED";
                            localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), data: cachedData.data[updatedIndex] }));
                        }
                    }
                }
            });

            toast({ title: client.status === "DELETED" ? "User Retored successfully" : "User Deleted successfully", description: client.status === "DELETED" ? "OPENED" : "DELETED" })
            setClient(prevClient => ({ ...prevClient, status: client.status === "DELETED" ? "OPENED" : "DELETED", isDeleted: true }));
            setStatus(client.status === "DELETED" ? "OPENED" : "DELETED")
            setDialogOpen(false)
        } catch (error) {
            console.error(client.status === "DELETED" ? "Error Retoring user: " : "Error Deleting user: ", error)
            toast({ title: client.status === "DELETED" ? "Error Retoring user: " : "Error Deleting user: ", variant: "destructive" })
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <Card className="rounded-xl xl:w-1/3 mb-8 lg:mb-0">
                <CardHeader className="flex items-center">
                    <Avatar className="w-28 h-28 mb-6">
                        <Input type="file" id="avatarUpload" accept=".jpeg, .jpg, .png, .gif" style={{ display: 'none' }} />
                        <AvatarImage src={client.pdp ? client.pdp : "https://github.com/shadcn.png"} />
                        <AvatarFallback>CN</AvatarFallback>
                        {/* <div className="absolute h-full w-full flex flex-col items-center justify-center text-white bg-black bg-opacity-50 opacity-0 hover:opacity-100 transition-opacity duration-200">
                                            <Camera />
                                            Upload Photo
                                        </div> */}
                    </Avatar>
                    <CardDescription className="flex flex-col items-center">
                        <span>Allowed *.jpeg, *.jpg, *.png, *.gif </span>
                        <span>max size of 3 Mb</span>
                    </CardDescription>
                </CardHeader>
                <CardContent className="mt-5 text-center">
                    {(status === "APPROVED" || status === "BLOCKED") &&
                        <div className="flex items-center justify-center space-x-2 mb-8">
                            <Label htmlFor="statusChange">Profile Blocked</Label>
                            <Switch checked={status === "BLOCKED"} id="statusChange" onCheckedChange={(value) => handleBlock(value)} />
                            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Are you absolutely sure?</DialogTitle>
                                        <DialogDescription>
                                            This action will Change this account Status from {client.status} to {statusMessage}.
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
                    }
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger className={`${client.status === "DELETED" ? "bg-primary/50 hover:bg-primary/25" : "text-destructive-foreground bg-destructive/50 hover:bg-destructive/25"} h-10 px-4 py-2 rounded`}>
                            {client.status === "DELETED" ? "Restore Profile" : "Delete Profile"}
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Are you absolutely sure?</DialogTitle>
                                <DialogDescription>
                                    This action will {client.status === "DELETED" ? "Restore" : "Delete"} this account
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="sm:justify-start">
                                <DialogClose asChild>
                                    <Button type="button" variant="secondary">
                                        Close
                                    </Button>
                                </DialogClose>
                                <Button size="sm" variant={client.status === "DELETED" ? "default" : "destructive"}
                                    onClick={() => handleDelete()} disabled={loading}>{client.status === "DELETED" ? "Restore" : "Delete"}  {loading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                </CardContent>
            </Card>
            <Card className="rounded-xl flex-1">
                <CardHeader className="relative">
                    <CardTitle className="absolute -top-3 left-3">General information</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="md:flex gap-4">
                        <div className="w-full relative mb-5">
                            <Label htmlFor="name" className="absolute -top-2 left-3 bg-card">Name</Label>
                            <Input type="text" id="name" placeholder="name" className={`py-6 focus:border-none cursor-default`}
                                value={client.name} readOnly />
                        </div>
                        <div className="w-full relative mb-5">
                            <Label htmlFor="pseudo" className="absolute -top-2 left-3 bg-card">Pseudo</Label>
                            <Input type="text" id="pseudo" placeholder="pseudo" className={`py-6 focus:border-none cursor-default`}
                                value={client.pseudo} readOnly />
                        </div>
                    </div>
                    <div className="md:flex gap-4">
                        <div className="w-full relative mb-5">
                            <Label htmlFor="phone" className="absolute -top-2 left-3 bg-card">Phone</Label>
                            <Input type="text" id="phone" placeholder="phone" className={`py-6 focus:border-none cursor-default`}
                                value={client.phone} readOnly />
                        </div>
                        <div className="w-full relative mb-5">
                            <Label htmlFor="email" className="absolute -top-2 left-3 bg-card">E-mail</Label>
                            <Input type="email" id="email" placeholder="email" className={`py-6 focus:border-none cursor-default`}
                                value={client.email} readOnly />
                        </div>
                    </div>
                    <div className="md:flex gap-4 mb-5">
                        <div className="w-full relative">
                            <Label htmlFor="region" className="absolute -top-2 left-3 bg-card">Region</Label>
                            <Textarea placeholder="Region" id="region" className="cursor-default focus:border-none" value={client.region} readOnly />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {client.cinUrlFront &&
                            <div>
                                <Dialog>
                                    <DialogTrigger>
                                        <img src={client.cinUrlFront} alt="" className="w-full h-full rounded-xl" />
                                    </DialogTrigger>
                                    <DialogContent className="p-0">
                                        <img src={client.cinUrlFront} alt="" className="w-full h-full" />
                                    </DialogContent>
                                </Dialog>
                            </div>
                        }
                        {client.cinUrlBack &&
                            <div>
                                <Dialog>
                                    <DialogTrigger>
                                        <img src={client.cinUrlBack} alt="" className="w-full h-full rounded-xl" />
                                    </DialogTrigger>
                                    <DialogContent className="p-0">
                                        <img src={client.cinUrlBack} alt="" className="w-full h-full" />
                                    </DialogContent>
                                </Dialog>
                            </div>
                        }
                    </div>
                </CardContent>
            </Card>
        </>
    );
}

export default General;