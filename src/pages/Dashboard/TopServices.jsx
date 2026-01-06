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
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

// Default/Mock Data
const DEFAULT_TOP_SERVICES = [
    { name: "Plumbing", count: 45, total_price: 12500, image: "/images/insta Logo.png" },
    { name: "Electrical", count: 38, total_price: 11200, image: "/images/insta Logo.png" },
    { name: "Carpentry", count: 32, total_price: 9800, image: "/images/insta Logo.png" },
    { name: "Painting", count: 28, total_price: 7500, image: "/images/insta Logo.png" },
    { name: "Cleaning", count: 25, total_price: 6200, image: "/images/insta Logo.png" }
];

const TopServices = () => {
    const [topServices, setTopServices] = useState(DEFAULT_TOP_SERVICES);
    const [lastCheck, setLastCheck] = useState("Just now");
    const [cachedData, setCachedData] = useState(true);

    useEffect(() => {
        setTopServices(DEFAULT_TOP_SERVICES);
        setLastCheck("Just now");
    }, [cachedData]);

    const handleRefresh = () => {
        setCachedData(!cachedData);
    };

    return (
        <Card className="drop-shadow-2xl h-fit">
            <CardHeader className="md:flex-row md:items-center">
                <CardTitle>
                    <Button variant="link" className="text-2xl font-semibold leading-none tracking-tight p-0 h-auto text-card-foreground"
                        onClick={handleRefresh}>Top Services</Button>
                </CardTitle>
                <CardDescription className="md:ml-auto">last Check : {lastCheck}</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <Table className="border rounded-md">
                    <TableBody>
                        {topServices.length > 0 ?
                            topServices.map((topService, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium flex items-center gap-3">
                                        <Avatar className="rounded-lg">
                                            <AvatarImage src={topService.image} loading="lazy" />
                                            <AvatarFallback><img src="/images/insta Logo.png" loading="lazy" /></AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-bold">{topService.name}</p>
                                            <p>{topService.total_price.toLocaleString()} DT</p>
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