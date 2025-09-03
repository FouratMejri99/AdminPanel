import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const Security = ({ client }) => {
    const [newpassword, setNewPassword] = useState('');
    const [confirmnewpassword, setConfirmNewPassword] = useState('');
    
    return (
        <Card className="rounded-xl">
            <CardHeader className="relative">
                <CardTitle className="absolute -top-3 left-3">Security information</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="w-full relative mb-5">
                    <Label htmlFor="password" className="absolute -top-2 left-3 bg-card">Old Password</Label>
                    <Input type="text" id="password" placeholder="password" className={`py-6 focus:border-none`}
                        value={client.password} readOnly />
                </div>
                <div className="md:flex gap-4">
                    <div className="w-full relative mb-5">
                        <Label htmlFor="newpassword" className="absolute -top-2 left-3 bg-card">New Password</Label>
                        <Input type="text" id="newpassword" placeholder="new password" className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0`}
                            value={newpassword} onChange={(e) => setNewPassword(e.target.value)} />
                    </div>
                    <div className="w-full relative mb-5">
                        <Label htmlFor="confirmnewpassword" className="absolute -top-2 left-3 bg-card">Confirm New Password</Label>
                        <Input type="text" id="confirmnewpassword" placeholder="confirm new password" className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0`}
                            value={confirmnewpassword} onChange={(e) => setConfirmNewPassword(e.target.value)} />
                    </div>
                </div>
                <div className="text-right">
                    <Button >Save Changes</Button>
                </div>
            </CardContent>
        </Card>
    );
}

export default Security;