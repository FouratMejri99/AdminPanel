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
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

// Default/Mock Data
const DEFAULT_TOP_HANDYMAN = [
    { id: "1", name: "Ahmed Ben Ali", appointmentCount: 52, topService: "Plumbing", totalPrice: 14500, pdp: "/images/insta Logo.png" },
    { id: "2", name: "Mohamed Trabelsi", appointmentCount: 48, topService: "Electrical", totalPrice: 13200, pdp: "/images/insta Logo.png" },
    { id: "3", name: "Salah Hammami", appointmentCount: 41, topService: "Carpentry", totalPrice: 11800, pdp: "/images/insta Logo.png" },
    { id: "4", name: "Youssef Khelifi", appointmentCount: 35, topService: "Painting", totalPrice: 9800, pdp: "/images/insta Logo.png" },
    { id: "5", name: "Karim Bouslama", appointmentCount: 29, topService: "Cleaning", totalPrice: 7500, pdp: "/images/insta Logo.png" }
];

const TopHandyman = () => {
    const [topUsers, setTopUsers] = useState(DEFAULT_TOP_HANDYMAN);
    const [lastCheck, setLastCheck] = useState("Just now");
    const [cachedData, setCachedData] = useState(true);

    useEffect(() => {
        setTopUsers(DEFAULT_TOP_HANDYMAN);
        setLastCheck("Just now");
    }, [cachedData]);

    const handleRefresh = () => {
        setCachedData(!cachedData);
    };

    return (
        <Card className="drop-shadow-2xl">
            <CardHeader className="md:flex-row md:items-center">
                <CardTitle>
                    <Button variant="link" className="text-2xl font-semibold leading-none tracking-tight p-0 h-auto text-card-foreground"
                        onClick={handleRefresh}>Top Handyman</Button>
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
                        {topUsers.length > 0 ?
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
                                    <TableCell className="text-right font-medium">{user.totalPrice.toLocaleString()} DT</TableCell>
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