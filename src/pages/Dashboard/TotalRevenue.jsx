import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Store } from "lucide-react";
import { useEffect, useState } from "react";

// Default/Mock Data
const DEFAULT_REVENUE = 125000;

const TotalRevenue = () => {
    const [totalRevenue, setTotalRevenue] = useState(DEFAULT_REVENUE);
    const [cachedData, setCachedData] = useState(true);
    const [lastCheck, setLastCheck] = useState("Just now");

    useEffect(() => {
        setTotalRevenue(DEFAULT_REVENUE);
        setLastCheck("Just now");
    }, [cachedData]);

    const handleRefresh = () => {
        setCachedData(!cachedData);
    };

    return (
        <Card className="drop-shadow-2xl">
            <CardHeader className="relative">
                <CardTitle className="absolute -top-4 border rounded-xl w-20 h-20 bg-[#5DB461] flex justify-center items-center">
                    <Store className="text-white" size={32} />
                </CardTitle>
                <CardDescription className="flex flex-col items-end">
                    <Button variant="link" className="text-base flex items-center gap-1 text-muted-foreground p-0 h-auto"
                        onClick={handleRefresh}>
                        Revenue
                    </Button>
                    <span className="text-2xl font-bold text-foreground">{totalRevenue.toLocaleString()} DT</span>
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-xs p-0 mt-3 text-right">last Check: {lastCheck}</div>
            </CardContent>
        </Card>
    );
}

export default TotalRevenue;