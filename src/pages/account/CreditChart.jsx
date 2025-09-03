import Chart from 'react-apexcharts'

const CreditChart = ({ client }) => {
    return (
        <Chart options={{
            dataLabels: { enabled: false, },
            labels: ["Credit", "Limit"],
            colors: ["#000", "#F8D41B"],
            legend: {
                position: "bottom",
                markers: {
                    radius: 5,
                    width: 20,
                    height: 20
                }
            },
            plotOptions: {
                pie: {
                    donut: {
                        labels: {
                            show: true,
                            total: {
                                show: true,
                                label: client.credit + " /",
                                fontSize: "25px",
                                color: "#000",
                                fontWeight: 700
                            },
                            value: {
                                color: "#F8D41B"
                            }
                        }
                    }
                }
            }
        }} series={[client.credit, 100 - client.credit]} type="donut" />
    );
}

export default CreditChart;