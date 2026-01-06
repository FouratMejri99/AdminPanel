import { useEffect, useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/button";

// Default/Mock Data
const DEFAULT_USERS_DATA = {
    totalUsers: 1250,
    totalTnkers: 850,
    totalTnkersPro: 400
};

const TotalUsers = () => {
    const [totalUsers, setTotalUsers] = useState(DEFAULT_USERS_DATA.totalUsers);
    const [totalTnkersPro, setTotalTnkersPro] = useState(DEFAULT_USERS_DATA.totalTnkersPro);
    const [totalTnkers, setTotalTnkers] = useState(DEFAULT_USERS_DATA.totalTnkers);
    const [cachedData, setCachedData] = useState(true);
    const [lastCheck, setLastCheck] = useState("Just now");

    // Effect hook to load default data
    useEffect(() => {
        // Use default data
        setTotalUsers(DEFAULT_USERS_DATA.totalUsers);
        setTotalTnkers(DEFAULT_USERS_DATA.totalTnkers);
        setTotalTnkersPro(DEFAULT_USERS_DATA.totalTnkersPro);
        setLastCheck("Just now");
    }, [cachedData]);

    const handleRefresh = () => {
        setCachedData(!cachedData);
    };

    return (
        <Card className="drop-shadow-2xl">
            <CardHeader className="relative">
                <CardTitle className="absolute -top-4 border rounded-xl w-20 h-20 bg-[#3F98EE] flex justify-center items-center">
                    <BarChart2 className="text-white" size={32} />
                </CardTitle>
                <CardDescription className="flex flex-col items-end">
                    <Button variant="link" className="text-base text-muted-foreground p-0 h-auto"
                        onClick={handleRefresh}>
                        Total Users
                    </Button>
                    <span className="text-2xl font-bold text-foreground">{totalUsers}</span>
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-right">{totalTnkers} users | {totalTnkersPro} professionals</div>
                <div className="text-xs p-0 mt-3 text-right">last Check: {lastCheck}</div>
            </CardContent>
        </Card>
    );
}

export default TotalUsers;
