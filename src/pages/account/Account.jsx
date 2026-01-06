import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { db } from "@/config/firebase";
import { doc, getDoc } from 'firebase/firestore';
import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from "react";
import AccountLoading from "@/components/loading/AccountLoading";
import General from "./General";
import Security from "./Security";
import Interventions from "./Interventions";
import Settings from "./Settings";
import Credit from "./Credit";
import NotFound from "../NotFound";

const Account = () => {
    const { id } = useParams();
    const clientRef = doc(db, "users", id);
    const [client, setClient] = useState(null);
    const [loading, setLoading] = useState(true);

    const [status, setStatus] = useState("")

    useEffect(() => {
        const fetchDocument = async () => {
            setLoading(true);
            try {
                const clientData = await getDoc(clientRef);
                if (clientData.exists()) {
                    setClient(clientData.data());
                    setStatus(clientData.data().status)
                } else {
                    console.log('client does not exist');
                }
            } catch (error) {
                console.error('Error fetching client:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDocument();
    }, [id]);

    return (
        <Card className="border-transparent bg-background shadow-none border-none">
            <CardHeader className="p-0 md:p-6">
                <CardTitle>Account</CardTitle>
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <Link to='/' className="transition-colors hover:text-foreground">
                                Dashboard
                            </Link>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <Link to={"/tnkerspro"} className="transition-colors hover:text-foreground">
                                Professionals
                            </Link>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage>{loading ? "" : client ? client.name + " account" : ""} </BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
            </CardHeader>
            <CardContent className="mt-5 md:mt-0 p-0">
                {loading ? (
                    <AccountLoading />
                ) : client ? (
                    <Tabs defaultValue="account">
                        <div className="overflow-x-auto mb-5">
                            <TabsList>
                                <TabsTrigger value="account">General</TabsTrigger>
                                <TabsTrigger value="security">Security</TabsTrigger>
                                <TabsTrigger value="interventions" >Interventions</TabsTrigger>
                                <TabsTrigger value="credit">Credit</TabsTrigger>
                                <TabsTrigger value="settings">Settings</TabsTrigger>
                            </TabsList>
                        </div>
                        <TabsContent value="account" className="lg:flex gap-6">
                            <General client={client} status={status} setStatus={setStatus} setClient={setClient} />
                        </TabsContent>
                        <TabsContent value="security">
                            <Security client={client} />
                        </TabsContent>
                        <TabsContent value="interventions">
                            <Interventions client={client} />
                        </TabsContent>
                        <TabsContent value="credit">
                            <Credit client={client} setClient={setClient} />
                        </TabsContent>
                        <TabsContent value="settings">
                            <Settings client={client} status={status} setStatus={setStatus} setClient={setClient} />
                        </TabsContent>
                    </Tabs>
                ) : (
                    <NotFound />
                )}
            </CardContent>
        </Card>
    );
}

export default Account;