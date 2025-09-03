import { ChevronLeft, ChevronRight, LayoutDashboard, BookText, Notebook, LayoutList, BadgeDollarSign, UserCog, UsersRound, Settings, BookUser, Banknote, Percent } from "lucide-react"
import { useContext, useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar"
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"

import { Link, useLocation } from "react-router-dom"
import { useTheme } from "@/components/theme-provider"
import { Context } from "@/context/AuthContext"
import { updateProfile } from "firebase/auth"

// List of navigation items with title, icon, active state, and link
const navItems = [
    {
        title: "Dashboard",
        icon: <LayoutDashboard />,
        link: "/",
    },
    {
        title: "Blogs",
        icon: <BookText />,
        link: "/blogs",
    },
    {
        title: "Bookings",
        icon: <Notebook />,
        link: "/bookings",
    },
    {
        title: "Categories",
        icon: <LayoutList />,
        link: "/categories",
    },
    {
        title: "Services",
        icon: <BadgeDollarSign />,
        link: "/services",
    },
    {
        title: "Tnkers",
        icon: <UsersRound />,
        link: "/tnkers",
    },
]

const Sidebar = ({ className, expanded, setExpanded, ...props }) => {
    const { user } = useContext(Context);
    const location = useLocation();
    // the activeLink state is used to highlight the current active item of the sidebar. 
    const [activeLink, setActiveLink] = useState("");
    // the expanded state of our sidebar. this is a hook that keeps track of whether our sidebar is currently expanded or not.

    const { theme } = useTheme();
    const logoSrc = theme === 'light' ? '/images/Logo Tinker black T.svg' : '/images/Logo Tinker w N.svg';

    useEffect(() => {
        // Update active link when the location changes
        setActiveLink(location.pathname);
    }, [location]);
    return (
        <Card className={cn(`${expanded ? "w-[250px]" : "w-[150px]"} fixed h-full transition-all hidden xl:flex flex-col rounded-none`, className)} {...props}>
            <CardHeader className="relative mb-3">
                <CardTitle className="flex justify-center">
                    <img
                        src={logoSrc}
                        className={`overflow-hidden transition-all ${expanded ? "w-3/4" : "w-full"} `}
                        alt="Tnker Logo"
                    />
                </CardTitle>
                <Button variant="outline" size="sm"
                    onClick={() => setExpanded((curr) => !curr)}
                    className="absolute rounded-full -right-5 p-1.5 hover:bg-primary/50 transition-all">
                    {expanded ? <ChevronLeft /> : <ChevronRight />}
                </Button>
            </CardHeader>
            {/* Content */}
            <div className="overflow-auto h-full custom-scrollbar">
                <div className="min-h-full flex flex-col justify-between">
                    <CardContent>
                        {navItems.map((item, index) => (
                            <Link to={item.link} key={index} className={`mb-2 p-3 flex items-center last:mb-0 cursor-pointer rounded-md transition-all 
                                ${item.link === activeLink ? "bg-primary/15 hover:bg-primary/50 dark:bg-primary/75 dark:hover:bg-primary" : "hover:bg-secondary"}
                                ${expanded ? "" : "flex-col"}`}>
                                {item.icon}
                                <p className={`${expanded ? "text-lg" : "text-sm hidden"} text-center font-medium leading-none ms-1`}>{item.title}</p>
                            </Link>
                        ))}
                        <Accordion type="single" collapsible>
                            <AccordionItem value="item-1" className={`border-none`}>
                                <AccordionTrigger className={`mb-2 p-3 last:mb-0 cursor-pointer rounded-md transition-all gap-1 ${!expanded && "flex-col"}
                                    ${("/plans" === activeLink || "/agencies" === activeLink || "/tnkerspro" === activeLink || "/coupons" === activeLink) ? "bg-primary/15 hover:bg-primary/50 dark:bg-primary/75 dark:hover:bg-primary" : "hover:bg-secondary"}`}
                                    iconVisible={true}>
                                    <div className={`flex items-center gap-1 ${expanded ? "" : "flex-col items-center"}`}><BookUser /> <span className={`${!expanded && "hidden"}`}>Agencies Edition</span> </div>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <Link to={"/agencies"} className={`p-3 flex items-center last:mb-0 cursor-pointer rounded-md transition-all ${"/agencies" === activeLink ? "bg-primary/15 hover:bg-primary/50 dark:bg-primary/75 dark:hover:bg-primary" : "hover:bg-secondary"} ${expanded ? "ml-4" : "flex-col"}`}>
                                        <BookUser />
                                        <p className={`${expanded ? "text-lg" : "text-sm"} text-center font-medium leading-none ms-1`}>Agencies</p>
                                    </Link>
                                    <Link to={"/tnkerspro"} className={`p-3 flex items-center last:mb-0 cursor-pointer rounded-md transition-all ${"/tnkerspro" === activeLink ? "bg-primary/15 hover:bg-primary/50 dark:bg-primary/75 dark:hover:bg-primary" : "hover:bg-secondary"} ${expanded ? "ml-4" : "flex-col"}`}>
                                        <UserCog />
                                        <p className={`${expanded ? "text-lg" : "text-sm"} text-center font-medium leading-none ms-1`}>Tnkers Pro</p>
                                    </Link>
                                    <Link to={"/plans"} className={`p-3 flex items-center last:mb-0 cursor-pointer rounded-md transition-all 
                                        ${"/plans" === activeLink ? "bg-primary/15 hover:bg-primary/50 dark:bg-primary/75 dark:hover:bg-primary" : "hover:bg-secondary"}
                                        ${expanded ? "ml-4" : "flex-col"}`}>
                                        <Banknote />
                                        <p className={`${expanded ? "text-lg" : "text-sm"} text-center font-medium leading-none ms-1`}>Plans</p>
                                    </Link>
                                    <Link to={"/coupons"} className={`p-3 flex items-center last:mb-0 cursor-pointer rounded-md transition-all 
                                        ${"/coupons" === activeLink ? "bg-primary/15 hover:bg-primary/50 dark:bg-primary/75 dark:hover:bg-primary" : "hover:bg-secondary"}
                                        ${expanded ? "ml-4" : "flex-col"}`}>
                                        <Percent />
                                        <p className={`${expanded ? "text-lg" : "text-sm"} text-center font-medium leading-none ms-1`}>Coupons</p>
                                    </Link>
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </CardContent>
                    {/* end Content */}
                    <CardContent>
                        <Link to={"/settings"} className={`mb-2 p-3 flex items-center last:mb-0 cursor-pointer rounded-md transition-all 
                            ${"/settings" === activeLink ? "bg-primary/15 hover:bg-primary/50 dark:bg-primary/75 dark:hover:bg-primary" : "hover:bg-secondary"}
                            ${expanded ? "" : "flex-col"}`}>
                            <Settings />
                            <p className={`${expanded ? "text-lg" : "text-sm"}  font-medium leading-none ms-1`}>Settings</p>
                        </Link>
                        <div className="flex items-center justify-center">
                            <Avatar className="h-14 w-14 border">
                                <AvatarImage src="/images/Logo Tinker f.svg" alt="@shadcn" />
                                <AvatarFallback className="text-center">Tnker Admin</AvatarFallback>
                            </Avatar>
                            <div className={`flex flex-col overflow-hidden transition-all ${expanded ? "w-52 ml-3" : "w-0 opacity-0"}`}>
                                <h4 className="font-semibold">{user.displayName ? user.displayName : "Tnker Admin"}</h4>
                                <span className="text-xs">{user.email}</span>
                            </div>
                        </div>
                    </CardContent>
                </div>
            </div>
        </Card>
    )
}

export default Sidebar;
