import { useEffect, useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Armchair } from "lucide-react";
import { Button } from "@/components/ui/button";

// Default/Mock Data
const DEFAULT_BOOKINGS = 342;

const TotalBookings = () => {
    const [totalBookings, setTotalBookings] = useState(DEFAULT_BOOKINGS);
    const [cachedData, setCachedData] = useState(true);
    const [lastCheck, setLastCheck] = useState("Just now");

    // Effect hook to load default data
    useEffect(() => {
        setTotalBookings(DEFAULT_BOOKINGS);
        setLastCheck("Just now");
    }, [cachedData]);

    const handleRefresh = () => {
        setCachedData(!cachedData);
    };


    return (
        <Card className="drop-shadow-2xl">
            <CardHeader className="relative">
                <CardTitle className="absolute -top-4 border rounded-xl w-20 h-20 bg-[#37373D] flex justify-center items-center">
                    <Armchair className="text-white" size={32} />
                </CardTitle>
                <CardDescription className="flex flex-col items-end">
                    <Button variant="link" className="text-base flex items-center gap-1 text-muted-foreground p-0 h-auto"
                        onClick={handleRefresh}>
                        Bookings
                    </Button>
                    <span className="text-2xl font-bold text-foreground">{totalBookings}</span>
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-xs p-0 mt-3 text-right">last Check: {lastCheck}</div>
            </CardContent>
        </Card>
    );
}

export default TotalBookings;