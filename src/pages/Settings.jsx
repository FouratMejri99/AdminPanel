import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { db } from "@/config/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";
import { formatTimeSinceLastCheck } from "@/utils/firestoreUtils";

const Settings = () => {
    const [helpLink, setHelpLink] = useState("")
    const [helpLinkLoading, setHelpLinkLoading] = useState(false)
    const [policyLink, setPolicyLink] = useState("")
    const [policyLinkLoading, setPolicyLinkLoading] = useState(false)
    const [termLink, setTermLink] = useState("")
    const [termLinkLoading, setTermLinkLoading] = useState(false)
    const [cached, setChached] = useState(false);

    const { toast } = useToast()
    const [lastCheck, setLastCheck] = useState("")

    const fetchAppGeneralInfo = async () => {
        const appGeneralInfoRef = doc(db, 'app', 'appGeneralInfo'); // Reference to the document
        try {
            const appGeneralInfoSnapshot = await getDoc(appGeneralInfoRef); // Fetch the document
            if (appGeneralInfoSnapshot.exists()) {
                const data = appGeneralInfoSnapshot.data(); // Extract data from the snapshot
                // Update state with the fetched data
                data.help_link && setHelpLink(data.help_link);
                data.privacy_policy_link && setPolicyLink(data.privacy_policy_link);
                data.terms_of_use_link && setTermLink(data.terms_of_use_link);

                localStorage.setItem(`settingslinks`, JSON.stringify({ timestamp: Date.now(), data: { help_link: data.help_link, privacy_policy_link: data.privacy_policy_link, terms_of_use_link: data.terms_of_use_link } }));
            } else {
                console.log("appGeneralInfo document does not exist");
            }
        } catch (error) {
            console.error("Error fetching appGeneralInfo:", error);
        }
    };

    useEffect(() => {
        const cachedSettignsLinks = localStorage.getItem(`settingslinks`);
        if (cachedSettignsLinks) {
            const parsedData = JSON.parse(cachedSettignsLinks).data
            if (parsedData.help_link) setHelpLink(parsedData.help_link)
            if (parsedData.privacy_policy_link) setPolicyLink(parsedData.privacy_policy_link)
            if (parsedData.terms_of_use_link) setTermLink(parsedData.terms_of_use_link)
            setLastCheck(formatTimeSinceLastCheck(JSON.parse(cachedSettignsLinks).timestamp))
        } else {
            fetchAppGeneralInfo(); // Call the fetch function when component mounts
            setLastCheck(formatTimeSinceLastCheck(Date.now()))
        }
    }, [cached]); // Empty dependency array to ensure useEffect runs only once on component mount

    const handleSaveHelpLink = async () => {
        setHelpLinkLoading(true)
        try {
            // Update the help link in Firestore
            const appGeneralInfoRef = doc(db, 'app', 'appGeneralInfo');
            await updateDoc(appGeneralInfoRef, { help_link: helpLink.trim() === "" ? null : helpLink });
            toast({ title: "Contact link saved successfully." })
            const cachedSettignsLinks = localStorage.getItem(`settingslinks`);
            if (cachedSettignsLinks) {
                const parsedData = JSON.parse(cachedSettignsLinks).data
                parsedData.help_link = helpLink.trim() === "" ? null : helpLink
                localStorage.setItem(`settingslinks`, JSON.stringify({ data: parsedData }));
            }
        } catch (error) {
            console.error("Error saving help link:", error);
            toast({ title: "Error saving help link.", variant: "destructive" })
        } finally {
            setHelpLinkLoading(false)
        }
    };

    const handleSavePolicyLink = async () => {
        setPolicyLinkLoading(true)
        try {
            // Update the help link in Firestore
            const appGeneralInfoRef = doc(db, 'app', 'appGeneralInfo');
            await updateDoc(appGeneralInfoRef, { privacy_policy_link: policyLink.trim() === "" ? null : policyLink });
            toast({ title: "Privacy & Policy Link saved successfully." })
            const cachedSettignsLinks = localStorage.getItem(`settingslinks`);
            if (cachedSettignsLinks) {
                const parsedData = JSON.parse(cachedSettignsLinks).data
                parsedData.privacy_policy_link = policyLink.trim() === "" ? null : policyLink
                localStorage.setItem(`settingslinks`, JSON.stringify({ data: parsedData }));
            }
        } catch (error) {
            console.error("Error saving Privacy & Policy Link:", error);
            toast({ title: "Error saving Privacy & Policy Link.", variant: "destructive" })
        } finally {
            setPolicyLinkLoading(false)
        }
    };

    const handleSaveTermLink = async () => {
        setTermLinkLoading(true)
        try {
            // Update the help link in Firestore
            const appGeneralInfoRef = doc(db, 'app', 'appGeneralInfo');
            await updateDoc(appGeneralInfoRef, { terms_of_use_link: termLink.trim() === "" ? null : termLink });
            toast({ title: "Term Of Use Link saved successfully." })
            const cachedSettignsLinks = localStorage.getItem(`settingslinks`);
            if (cachedSettignsLinks) {
                const parsedData = JSON.parse(cachedSettignsLinks).data
                parsedData.terms_of_use_link = termLink.trim() === "" ? null : termLink
                localStorage.setItem(`settingslinks`, JSON.stringify({ data: parsedData }));
            }
        } catch (error) {
            console.error("Error saving Term Of Use Link:", error);
            toast({ title: "Error saving Term Of Use Link.", variant: "destructive" })
        } finally {
            setTermLinkLoading(false)
        }
    };

    return (
        <Card className="border-transparent md:border-border">
            <CardHeader className="p-0 md:p-6">
                <CardTitle>
                    <Button size="sm" variant="link" className="text-xl sm:text-2xl text-primary-foreground dark:text-primary px-0"
                        onClick={() => { localStorage.removeItem("settingslinks"); setChached(!cached) }}>
                        Settings
                    </Button>
                    <p className="text-xs p-0 mb-2 md:mb-0">last check: {lastCheck}</p>
                </CardTitle>
            </CardHeader>
            <CardContent className="mt-5 md:mt-0 p-0 md:p-6">
                <div className="flex flex-col gap-4">
                    <div>
                        <Label htmlFor="contact">Contact Link</Label>
                        <div className="flex items-center">
                            <Input type="text" id="contact" className="py-6 mr-5 hover:border-foreground focus:border-none transition-all"
                                value={helpLink} onChange={(e) => setHelpLink(e.target.value)} />
                            <Button size="sm" className="w-full" onClick={() => handleSaveHelpLink()} disabled={helpLinkLoading} >
                                Save {helpLinkLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            </Button>
                        </div>
                    </div>
                    <div>
                        <Label htmlFor="Policy">Privacy & Policy Link</Label>
                        <div className="flex items-center">
                            <Input type="text" id="Policy" className="py-6 mr-5 hover:border-foreground focus:border-none transition-all"
                                value={policyLink} onChange={(e) => setPolicyLink(e.target.value)} />
                            <Button size="sm" className="w-full" onClick={() => handleSavePolicyLink()} disabled={policyLinkLoading} >
                                Save {policyLinkLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            </Button>
                        </div>
                    </div>
                    <div>
                        <Label htmlFor="Term">Term Of Use Link</Label>
                        <div className="flex items-center">
                            <Input type="text" id="Term" className="py-6 mr-5 hover:border-foreground focus:border-none transition-all"
                                value={termLink} onChange={(e) => setTermLink(e.target.value)} />
                            <Button size="sm" className="w-full" onClick={() => handleSaveTermLink()} disabled={termLinkLoading}>
                                Save {termLinkLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            </Button>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export default Settings;