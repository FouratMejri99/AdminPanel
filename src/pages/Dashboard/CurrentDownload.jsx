import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import Chart from "react-apexcharts";
import { useTheme } from "@/components/theme-provider"


const CurrentDownload = () => {
    const { theme } = useTheme();
    return (
        <Card className="drop-shadow-2xl">
            <CardHeader>
                <CardTitle>Current Download</CardTitle>
            </CardHeader>
            <CardContent className="p-1 flex justify-center">
                <div className="w-full md:w-6/12 lg:w-full">
                    <Chart options={{
                        dataLabels: { enabled: false, },
                        labels: ['IOS', 'Android'],
                        legend: {
                            position: "bottom"
                        },
                        plotOptions: {
                            pie: {
                                donut: {
                                    size: "90",
                                    labels: {
                                        show: true,
                                        total: {
                                            show: true,
                                            color: theme === 'light' ? '#000' : '#fff',
                                        },
                                        value: {
                                            fontWeight: 700,
                                            fontSize: "25px",
                                            color: theme === 'light' ? '' : '#fff',
                                        }
                                    }
                                }
                            }
                        },
                        theme: {
                            mode : theme === 'light' ? 'light' : 'dark'
                        }
                    }} series={[41, 17]} type="donut" />
                </div>
            </CardContent>
        </Card>
    );
}

export default CurrentDownload;