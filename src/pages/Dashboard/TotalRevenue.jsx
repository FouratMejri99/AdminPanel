import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { db } from "@/config/firebase";
import { formatTimeSinceLastCheck, handleCacheClear, isCacheExpired } from "@/utils/firestoreUtils";
import { collection, getDocs } from "firebase/firestore";
import { Loader2, Store } from "lucide-react";
import { useEffect, useState } from "react";


const CACHE_EXPIRATION_TIME = 30 * 24 * 60 * 60 * 1000;

const TotalRevenue = () => {
    const appointmentsRef = collection(db, "appointements");

    const [totalRevenue, setTotalRevenue] = useState(0);
    const [cachedData, setCachedData] = useState(true);
    const [loading, setLoading] = useState(false);
    const [lastCheck, setLastCheck] = useState("")

    const getRevenue = async () => {
        setLoading(true)
        try {
            // get all appointments
            const appointmentsSnapshot = await getDocs(appointmentsRef);
            let totalRevenue = 0;
            appointmentsSnapshot.docs.map((doc) => {
                // Get the startingPrice from the appointment data
                const { startingPrice } = doc.data();

                // Parse the startingPrice to a float and remove the "dt" and " " characters
                const price = parseFloat(startingPrice.replace("dt", "").replace(" ", ""));
                totalRevenue += price;
            })
            setTotalRevenue(totalRevenue);
            localStorage.setItem("DashboardTotalRevenue", JSON.stringify({ timestamp: Date.now(), data: totalRevenue }))
        } catch (error) {
            console.error("error fetching Total Revenue : ", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        const cachedTotalRevenue = localStorage.getItem(`DashboardTotalRevenue`);
        if (cachedTotalRevenue && !isCacheExpired(JSON.parse(cachedTotalRevenue), CACHE_EXPIRATION_TIME)) {
            setTotalRevenue(JSON.parse(cachedTotalRevenue).data);
            setLoading(false)
            setLastCheck(formatTimeSinceLastCheck(JSON.parse(cachedTotalRevenue).timestamp))
        } else {
            // this is a function to fetch total data from firestore
            // it's a utility function reusable in many files
            // make sure to put the parametres in order
            getRevenue();
            setLastCheck(formatTimeSinceLastCheck(Date.now()))
        }
    }, [cachedData])

    return (
        <Card className="drop-shadow-2xl">
            <CardHeader className="relative">
                <CardTitle className="absolute -top-4 border rounded-xl w-20 h-20 bg-[#5DB461] flex justify-center items-center">
                    <Store className="text-white" size={32} />
                </CardTitle>
                <CardDescription className="flex flex-col items-end">
                    <Button variant="link" className="text-base flex items-center gap-1 text-muted-foreground p-0 h-auto"
                        onClick={() => handleCacheClear("DashboardTotalRevenue", null, setCachedData, cachedData)}>
                        Revenue
                    </Button>
                    <span className="text-2xl font-bold text-foreground">{loading ? <Loader2 className="animate-spin" /> : totalRevenue + " DT"}</span>
                </CardDescription>
            </CardHeader>
            <CardContent>
                {/* <span className="text-green-500">+1%</span> than yesterday */}
                <div className="text-xs p-0 mt-3 text-right">last Check: {lastCheck}</div>
            </CardContent>
        </Card>
    );
}

export default TotalRevenue;