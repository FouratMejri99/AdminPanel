import AccountLoading from "@/components/loading/AccountLoading";
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { db } from "@/config/firebase";
import { formatTimeSinceLastCheck, isCacheExpired } from "@/utils/firestoreUtils";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import GeneralInfo from "./GeneralInfo";
import Subscriptions from "./Subscriptions";
import NotFound from "../NotFound";
const CACHE_EXPIRATION_TIME = 60 * 60 * 1000;

const AgencyAcount = () => {
    const { id } = useParams();
    const agencytRef = doc(db, "agencies", id);
    const [agency, setAgency] = useState(null);
    const [loading, setLoading] = useState(true);
    const [lastCheck, setLastCheck] = useState("")

    const fetchDocument = async () => {
        setLoading(true);
        try {
            const agencyData = await getDoc(agencytRef);
            if (agencyData.exists()) {
                setAgency(agencyData.data());
                localStorage.setItem(
                    `Agency${id}`,
                    JSON.stringify({ timestamp: Date.now(), data: agencyData.data() })
                );
            } else {
                console.log('agency does not exist');
            }
        } catch (error) {
            console.error('Error fetching agency:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const cachedAgency = localStorage.getItem(`Agency${id}`);
        if (cachedAgency && !isCacheExpired(JSON.parse(cachedAgency), CACHE_EXPIRATION_TIME)) {
            setAgency(JSON.parse(cachedAgency).data);
            setLoading(false);
            setLastCheck(formatTimeSinceLastCheck(JSON.parse(cachedAgency).timestamp))
        } else {
            fetchDocument();
            setLastCheck(formatTimeSinceLastCheck(Date.now()))
        }
    }, [id]);
    return (
        <Card className="border-transparent bg-background shadow-none border-none">
            <CardHeader className="p-0 md:p-6">
                <CardTitle>Agency Account</CardTitle>
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <Link to='/' className="transition-colors hover:text-foreground">
                                Dashboard
                            </Link>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <Link to={"/agencies"} className="transition-colors hover:text-foreground">
                                Agencies
                            </Link>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage>{loading ? "" : agency ? agency.name + " account" : ""} </BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
            </CardHeader>
            <CardContent className="mt-5 md:mt-0 p-0">
                {loading ? (
                    <AccountLoading />
                ) : agency ? (
                    <Tabs defaultValue="account">
                        <div className="overflow-x-auto mb-5">
                            <TabsList>
                                <TabsTrigger value="account">General</TabsTrigger>
                                <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
                                <TabsTrigger value="interventions" >Interventions</TabsTrigger>
                            </TabsList>
                        </div>
                        <TabsContent value="account" className="lg:flex gap-6">
                            <GeneralInfo agency={agency} setAgency={setAgency} />
                        </TabsContent>
                        <TabsContent value="subscriptions">
                            <Subscriptions agency={agency} agencyId={id} />
                        </TabsContent>
                        <TabsContent value="interventions">
                            {/* <Interventions client={client} /> */}
                        </TabsContent>
                    </Tabs>
                ) : (
                    <NotFound />
                )}
            </CardContent>
        </Card>
    );
}

export default AgencyAcount;