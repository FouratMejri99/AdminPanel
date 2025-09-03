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
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { collection, getDocs, query } from "firebase/firestore";
import { db } from "@/config/firebase";
import { useEffect, useState } from "react";
import LoadingBar from "@/components/loading/LoadingBar";
import { formatTimeSinceLastCheck, handleCacheClear, isCacheExpired } from "@/utils/firestoreUtils";
import { Button } from "@/components/ui/button";

const CACHE_EXPIRATION_TIME = 30 * 24 * 60 * 60 * 1000;


const TopHandyman = () => {
    const appointmentsRef = collection(db, "appointements");

    const [topUsers, setTopUsers] = useState([])
    const [lastCheck, setLastCheck] = useState("")
    const [cachedData, setCachedData] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getTotalHandyman = async () => {
        setLoading(true)
        setError(null)
        try {
            // get all appointments
            const appointmentsSnapshot = await getDocs(appointmentsRef);

            // Initialize an empty array to store the top handyman users
            let topHandymanUsers = []
            // Iterate over the appointments snapshot
            appointmentsSnapshot.docs.map((doc) => {
                // Get the sneyyi, services, and startingPrice from the appointment data
                const { sneyyi, services, startingPrice } = doc.data();

                // Find the index of the user in the topHandymanUsers array
                const userIndex = topHandymanUsers.findIndex((user) => user.id === sneyyi.id);
                // Parse the startingPrice to a float and remove the "dt" and " " characters
                const price = parseFloat(startingPrice.replace("dt", "").replace(" ", ""));

                // If the user is not found in the topHandymanUsers array, add them
                if (userIndex === -1) {
                    topHandymanUsers.push({
                        id: sneyyi.id,
                        name: sneyyi.name,
                        appointmentCount: 1,
                        services: services.split(", "),
                        totalPrice: price,
                        pdp: sneyyi.pdp
                    });
                } else {
                    // If the user is found, increment their appointment count, push the services to their services array, and add the price to their totalPrice
                    topHandymanUsers[userIndex].appointmentCount++;
                    topHandymanUsers[userIndex].services.push(...services.split(", "));
                    topHandymanUsers[userIndex].totalPrice += price;
                }
            })

            // Iterate over the topHandymanUsers array and calculate the topService for each user
            topHandymanUsers.forEach((user) => {
                const serviceCounts = {};

                // Iterate over the services array and count the occurrences of each service
                user.services.forEach((service) => {
                    if (!serviceCounts[service]) {
                        serviceCounts[service] = 0;
                    }

                    serviceCounts[service]++;
                });

                // Find the service with the highest count
                const topService = Object.keys(serviceCounts).reduce((a, b) =>
                    serviceCounts[a] > serviceCounts[b] ? a : b
                );

                // Set the topService property on the user object
                user.topService = topService;
            });

            // Sort the topHandymanUsers array in descending order of appointmentCount and slice the array to get the top 5 users
            topHandymanUsers = topHandymanUsers.sort((a, b) => b.appointmentCount - a.appointmentCount).slice(0, 5);
            setTopUsers(topHandymanUsers)

            // cache the data
            if (topHandymanUsers.length)
                localStorage.setItem("Dashboardtopusers", JSON.stringify({ timestamp: Date.now(), data: topHandymanUsers }))
        } catch (error) {
            console.error("error fetching top Handyman : ", error)
            setError("error fetching top Handyman")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        const cachedtopusers = localStorage.getItem(`Dashboardtopusers`);
        if (cachedtopusers && !isCacheExpired(JSON.parse(cachedtopusers), CACHE_EXPIRATION_TIME)) {
            setTopUsers(JSON.parse(cachedtopusers).data);
            setLoading(false)
            setLastCheck(formatTimeSinceLastCheck(JSON.parse(cachedtopusers).timestamp))
        } else {
            // this is a function to fetch total data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            getTotalHandyman();
            setLastCheck(formatTimeSinceLastCheck(Date.now()))
        }
    }, [cachedData])

    return (
        <Card className="drop-shadow-2xl">
            <CardHeader className="md:flex-row md:items-center">
                <CardTitle>
                    <Button variant="link" className="text-2xl font-semibold leading-none tracking-tight p-0 h-auto text-card-foreground"
                        onClick={() => handleCacheClear("Dashboardtopusers", null, setCachedData, cachedData)}>Top Handyman</Button>
                </CardTitle>
                <CardDescription className="md:ml-auto">last Check : {lastCheck}</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <Table className="border rounded-md">
                    <TableHeader className="bg-accent text-[15px]">
                        <TableRow className="h-14">
                            <TableHead>Seller</TableHead>
                            <TableHead>Top Service</TableHead>
                            <TableHead>Interventions</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ?
                            <TableRow className="hover:bg-background">
                                <TableCell className="h-20" colSpan="4">
                                    <div className="flex justify-center">
                                        <LoadingBar className={"w-1/2 "} />
                                    </div>
                                </TableCell>
                            </TableRow>
                            :
                            error ?
                                <TableRow className="hover:bg-background">
                                    <TableCell className="h-20" colSpan="4">
                                        <div className="flex justify-center">
                                            {error}
                                        </div>
                                    </TableCell>
                                </TableRow>
                                :
                                topUsers.length > 0 ?
                                    topUsers.map((user, index) => (
                                        <TableRow key={index}>
                                            <TableCell className="font-medium flex items-center gap-3">
                                                <Avatar className="rounded-lg">
                                                    <AvatarImage src={user.pdp} loading="lazy" />
                                                    <AvatarFallback><img src="/images/insta Logo.png" loading="lazy" /></AvatarFallback>
                                                </Avatar>
                                                {user.name}
                                            </TableCell>
                                            <TableCell>{user.topService}</TableCell>
                                            <TableCell>{user.appointmentCount}</TableCell>
                                            <TableCell className="text-right font-medium">{user.totalPrice} DT</TableCell>
                                        </TableRow>
                                    ))
                                    :
                                    <TableRow>
                                        <TableCell className="h-20" colSpan="4">
                                            <div className="flex justify-center">
                                                No services available
                                            </div>
                                        </TableCell>
                                    </TableRow>
                        }
                    </TableBody>
                </Table>
            </CardContent>
        </Card >
    );
}

export default TopHandyman;