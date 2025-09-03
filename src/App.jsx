import { Suspense, lazy, useState } from 'react';
import {
  createBrowserRouter,
  RouterProvider,
  Outlet
} from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider"
import { AuthContext } from "./context/AuthContext";
import { Protected } from "./pages/Protected";
import { Toaster } from "@/components/ui/toaster"
import LogoAnimated from './components/LogoAnimated';

const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'))
const Sidebar = lazy(() => import('./components/Nav/sidebar/Sidebar'))
const Topbar = lazy(() => import('./components/Nav/topbar/Topbar'))
const Login = lazy(() => import('./pages/Login'))
const TnkersPro = lazy(() => import("./pages/TnkersPro"))
const Categories = lazy(() => import("./pages/categories/Categories"))
const Bookings = lazy(() => import("./pages/Bookings"))
const Blogs = lazy(() => import("./pages/blogs/Blogs"))
const Services = lazy(() => import("./pages/services/Servies"))
const Settings = lazy(() => import("./pages/Settings"))
const NotFound = lazy(() => import("./pages/NotFound"))
const Tnkers = lazy(() => import("./pages/Tnkers"))
const Account = lazy(() => import("./pages/account/Account"))
const Agencies = lazy(() => import("./pages/Agencies"))
const Plans = lazy(() => import("./pages/plans/Plans"))
const Coupons = lazy(() => import("./pages/coupons/Coupons"))
const AgencyAcount = lazy(() => import("./pages/agencyAcount/AgencyAcount"))
// this is the layout of our app. It will wrap around all pages to provide a consistent look, except the login page which has its own separate layout
const Layout = () => {
  const [expanded, setExpanded] = useState(true)
  return (
    // light dark mode  is controlled by the theme provider in this file.
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
      <div className="flex font-baloo2">
        <Sidebar expanded={expanded} setExpanded={setExpanded} />
        <div className={`w-full transition-all ${expanded ? "xl:pl-[250px]" : "xl:pl-[150px]"}`}>
          <Topbar />
          <div className="p-3 md:p-8 mt-6 md:mt-0">
            <Outlet />
          </div>
          <Toaster />
        </div>
      </div>
    </ThemeProvider>
  )
}

function App() {
  // these are the availbe routes for our app.
  const router = createBrowserRouter([
    {
      path: "/",
      // the Protected component redirect us to the login page if there is no user
      element: <Protected><Layout /></Protected>,
      children: [
        {
          path: '/',
          element: <Dashboard />
        },
        {
          path: '/tnkerspro',
          element: <TnkersPro />
        },
        {
          path: '/tnkerspro/:id',
          element: <Account />
        },
        {
          path: '/tnkers',
          element: <Tnkers />
        },
        {
          path: '/agencies',
          element: <Agencies />
        },
        {
          path: '/agency/:id',
          element: <AgencyAcount />
        },
        {
          path: '/categories',
          element: <Categories />
        },
        {
          path: '/bookings',
          element: <Bookings />
        },
        {
          path: '/blogs',
          element: <Blogs />
        },
        {
          path: '/services',
          element: <Services />
        },
        {
          path: '/settings',
          element: <Settings />
        },
        {
          path: '/plans',
          element: <Plans />
        },
        {
          path: '/coupons',
          element: <Coupons />
        },
        {
          path: '*',
          element: <NotFound />
        },
      ]
    },
    {
      path: "/login",
      element: <Login />
    }
  ]);
  return (
    // the AuthContext check if there is a user 
    <Suspense fallback={<div className="relative hidden h-full max-h-screen dark:border-r lg:flex justify-center"><LogoAnimated /></div>}>
      <AuthContext>
        {/* Router will handle all of our routing logic and render the correct component based on the current url. */}
        <RouterProvider router={router} />
      </AuthContext>
    </Suspense>
  )
}

export default App
