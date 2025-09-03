import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    Table,
    TableBody,
    TableCell,
    TableRow,
} from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/config/firebase";
import { useEffect, useState } from "react";
import { formatTimeSinceLastCheck, handleCacheClear, isCacheExpired } from "@/utils/firestoreUtils";
import LoadingBar from "@/components/loading/LoadingBar";
import { Button } from "@/components/ui/button";

const CACHE_EXPIRATION_TIME = 30 * 24 * 60 * 60 * 1000;

const TopServices = () => {
    const servicesRef = collection(db, "services");
    const appointmentsRef = collection(db, "appointements");

    const [topServices, setTopServices] = useState([])
    const [lastCheck, setLastCheck] = useState("")
    const [cachedData, setCachedData] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const servicesQuery = query(servicesRef, orderBy("service_name"));
    const appointmentsQuery = query(appointmentsRef, orderBy("services"));

    const getTopServices = async () => {
        setLoading(true)
        setError(null)
        try {
            const servicesSnapshot = await getDocs(servicesQuery);
            const appointmentsSnapshot = await getDocs(appointmentsQuery);
            const servicesMap = {};
            servicesSnapshot.forEach((doc) => {
                servicesMap[doc.data().service_name] = { id: doc.id, image: doc.data().service_image };
            });
            const topServices = [];
            appointmentsSnapshot.forEach((doc) => {
                const services = doc.data().services.split(", ");
                const price = parseFloat(doc.data().startingPrice.replace("dt", "").replace(" ", ""));
                services.forEach((service) => {
                    if (servicesMap[service]) {
                        if (!topServices.find((s) => s.name === service)) {
                            topServices.push({ name: service, count: 1, total_price: price, image: servicesMap[service].image });
                        } else {
                            topServices.find((s) => s.name === service).count++;
                            topServices.find((s) => s.name === service).total_price += price;
                        }
                    }
                });
            });
            setTopServices(topServices.sort((a, b) => b.count - a.count).slice(0, 5))
            if (topServices.length)
                localStorage.setItem("Dashboardtopservices", JSON.stringify({ timestamp: Date.now(), data: topServices.sort((a, b) => b.count - a.count).slice(0, 5) }))
        } catch (error) {
            console.error("error fetching top services : ", error)
            setError("error fetching top services")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        const cachedtopservices = localStorage.getItem(`Dashboardtopservices`);
        if (cachedtopservices && !isCacheExpired(JSON.parse(cachedtopservices), CACHE_EXPIRATION_TIME)) {
            setTopServices(JSON.parse(cachedtopservices).data);
            setLoading(false)
            setLastCheck(formatTimeSinceLastCheck(JSON.parse(cachedtopservices).timestamp))
        } else {
            // this is a function to fetch total data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            getTopServices();
            setLastCheck(formatTimeSinceLastCheck(Date.now()))
        }

    }, [cachedData])

    return (
        <Card className="drop-shadow-2xl h-fit">
            <CardHeader className="md:flex-row md:items-center">
                <CardTitle>
                    <Button variant="link" className="text-2xl font-semibold leading-none tracking-tight p-0 h-auto text-card-foreground"
                        onClick={() => handleCacheClear("Dashboardtopservices", null, setCachedData, cachedData)}>Top Services</Button>
                </CardTitle>
                <CardDescription className="md:ml-auto">last Check : {lastCheck}</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <Table className="border rounded-md">
                    <TableBody>
                        {loading ?
                            <TableRow className="hover:bg-background">
                                <TableCell className="h-20">
                                    <div className="flex justify-center">
                                        <LoadingBar className={"w-1/2 "} />
                                    </div>
                                </TableCell>
                            </TableRow>
                            :
                            error ?
                                <TableRow className="hover:bg-background">
                                    <TableCell className="h-20">
                                        <div className="flex justify-center">
                                            {error}
                                        </div>
                                    </TableCell>
                                </TableRow>
                                :
                                topServices.length > 0 ?
                                    topServices.map((topService, index) => (
                                        <TableRow key={index}>
                                            <TableCell className="font-medium flex items-center gap-3">
                                                <Avatar className="rounded-lg">
                                                    <AvatarImage src={topService.image} loading="lazy" />
                                                    <AvatarFallback><img src="/images/insta Logo.png" loading="lazy" /></AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-bold">{topService.name}</p>
                                                    <p>{topService.total_price} DT</p>
                                                </div>
                                                <span className="self-end ml-auto">{topService.count}</span>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                    :
                                    <TableRow>
                                        <TableCell className="h-20">
                                            <div className="flex justify-center">
                                                No services available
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

export default TopServices;