import TotalBookings from "./TotalBookings";
import TotalUsers from "./TotalUsers";
import TotalRevenue from "./TotalRevenue";
// import TotalFollowers from "./TotalFollowers";
import CurrentDownload from "./CurrentDownload";
import WebSiteStat from "./WebSiteStat";
import TopHandyman from "./TopHandyman";
import TopServices from "./TopServices";


const Dashboard = () => {
    return (
        <>
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-7 lg:gap-4 mt-10">
                <TotalBookings />
                <TotalUsers />
                <TotalRevenue />
                {/* <TotalFollowers /> */}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-10">
                <CurrentDownload />
                <div className="lg:col-span-2">
                    <WebSiteStat />
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-10">
                <div className="lg:col-span-2">
                    <TopHandyman />
                </div>
                <TopServices />
            </div>
        </>
    )
}

export default Dashboard;