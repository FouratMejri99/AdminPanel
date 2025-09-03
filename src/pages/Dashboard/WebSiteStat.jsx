import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import Chart from "react-apexcharts";

const WebSiteStat = () => {
    return (
        <Card className="drop-shadow-2xl">
            <CardHeader>
                <CardTitle>Website</CardTitle>
            </CardHeader>
            <CardContent className="p-1">
                <Chart
                    options={{
                        xaxis: {
                            categories: ["jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Nov", "Dec"]
                        },
                        stroke: {
                            curve: "smooth"
                        },
                        chart: {
                            toolbar : {
                                show: false
                            }
                        }
                    }}
                    series={[
                        {
                            name: "",
                            data: [30, 40, 45, 40, 30, 40, 45, 60, 45, 40, 30]
                        },
                        {
                            name: "",
                            data: [50, 40, 45, 40, 50, 40, 30, 50, 45, 40, 50]
                        },
                    ]}
                    type="line"
                    height={360}
                />
            </CardContent>
        </Card>
    );
}

export default WebSiteStat;