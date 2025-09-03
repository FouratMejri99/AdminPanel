import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { UserPlus } from "lucide-react";

const TotalFollowers = () => {
    return (
        <Card className="drop-shadow-2xl">
            <CardHeader className="relative">
                <CardTitle className="absolute -top-4 border rounded-xl w-20 h-20 bg-[#E53470] flex justify-center items-center">
                    <UserPlus className="text-white" size={32} />
                </CardTitle>
                <CardDescription className="text-right flex flex-col">
                    <span className="text-base">Followers</span>
                    <span className="text-2xl font-bold text-foreground">+97</span>
                </CardDescription>
            </CardHeader>
            <CardContent>
                <span className="text-green-500">+55%</span> than last week
            </CardContent>
        </Card>
    );
}

export default TotalFollowers;