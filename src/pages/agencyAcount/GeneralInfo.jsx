import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const GeneralInfo = ({ agency, setAgency }) => {
    return (
        <>
            <Card className="rounded-xl xl:w-1/3 mb-8 lg:mb-0">
                <CardHeader className="flex items-center">
                    <Avatar className="w-28 h-28 mb-6">
                        <Input type="file" id="avatarUpload" accept=".jpeg, .jpg, .png, .gif" style={{ display: 'none' }} />
                        <AvatarImage src={agency.pdp ? agency.pdp : "/images/insta Logo.png"} />
                        <AvatarFallback>CN</AvatarFallback>
                        {/* <div className="absolute h-full w-full flex flex-col items-center justify-center text-white bg-black bg-opacity-50 opacity-0 hover:opacity-100 transition-opacity duration-200">
                                            <Camera />
                                            Upload Photo
                                        </div> */}
                    </Avatar>
                </CardHeader>
                <CardContent>
                    <div>
                        <span className="font-semibold">Created At:  </span>
                        {
                            new Date(agency.created_at.seconds * 1000).getFullYear() + "/" +
                            String(new Date(agency.created_at.seconds * 1000).getMonth() + 1).padStart(2, '0') + "/" +
                            String(new Date(agency.created_at.seconds * 1000).getDate()).padStart(2, '0') + " "
                        }
                    </div>
                    <div>
                        <span className="font-semibold">Started At:  </span>
                        {agency.dateStart}
                    </div>
                    <div>
                        <span className="font-semibold">Pays:  </span>
                        {agency.pays}
                    </div>
                    <div>
                        <span className="font-semibold">Activities:  </span>
                        {agency.activities}
                    </div>
                </CardContent>
            </Card>
            <Card className="rounded-xl flex-1">
                <CardHeader className="relative">
                    <CardTitle className="absolute -top-3 left-3">General information</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="md:flex gap-4">
                        <div className="w-full relative mb-5">
                            <Label htmlFor="name" className="absolute -top-2 left-3 bg-card">Name</Label>
                            <Input type="text" id="name" placeholder="name" className={`py-6 focus:border-none cursor-default`}
                                value={agency.name} readOnly />
                        </div>
                        <div className="w-full relative mb-5">
                            <Label htmlFor="matFiscal" className="absolute -top-2 left-3 bg-card">Matricule Fiscale</Label>
                            <Input type="text" id="matFiscal" placeholder="Matricule Fiscale" className={`py-6 focus:border-none cursor-default`}
                                value={agency.matFiscal} readOnly />
                        </div>
                    </div>
                    <div className="md:flex gap-4">
                        <div className="w-full relative mb-5">
                            <Label htmlFor="phone" className="absolute -top-2 left-3 bg-card">Phone</Label>
                            <Input type="text" id="phone" placeholder="phone" className={`py-6 focus:border-none cursor-default`}
                                value={agency.phone} readOnly />
                        </div>
                        <div className="w-full relative mb-5">
                            <Label htmlFor="email" className="absolute -top-2 left-3 bg-card">E-mail</Label>
                            <Input type="email" id="email" placeholder="email" className={`py-6 focus:border-none cursor-default`}
                                value={agency.email} readOnly />
                        </div>
                    </div>
                    <div className="md:flex gap-4 mb-5">
                        <div className="w-full relative">
                            <Label htmlFor="address" className="absolute -top-2 left-3 bg-card">Address</Label>
                            <Textarea placeholder="Address" id="address" className="cursor-default focus:border-none" value={agency.address} readOnly />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {agency.cinUrlFront &&
                            <div>
                                <Dialog>
                                    <DialogTrigger>
                                        <img src={agency.cinUrlFront} alt="" className="w-full h-full rounded-xl" />
                                    </DialogTrigger>
                                    <DialogContent className="p-0">
                                        <img src={agency.cinUrlFront} alt="" className="w-full h-full" />
                                    </DialogContent>
                                </Dialog>
                            </div>
                        }
                        {agency.cinUrlBack &&
                            <div>
                                <Dialog>
                                    <DialogTrigger>
                                        <img src={agency.cinUrlBack} alt="" className="w-full h-full rounded-xl" />
                                    </DialogTrigger>
                                    <DialogContent className="p-0">
                                        <img src={agency.cinUrlBack} alt="" className="w-full h-full" />
                                    </DialogContent>
                                </Dialog>
                            </div>
                        }
                    </div>
                </CardContent>
            </Card>
        </>
    );
}

export default GeneralInfo;