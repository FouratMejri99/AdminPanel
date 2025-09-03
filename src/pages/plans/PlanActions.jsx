import { useEffect, useState } from "react";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Plus, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addDoc, collection, deleteDoc, doc, getDocs, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { db } from "@/config/firebase";
import { useToast } from "@/components/ui/use-toast";

const PlanActions = ({ message, plan, setPlans, setTotalPlans, totalPlans, currentPage, setCurrentPage, totalPages }) => {
    const [dialogOpen, setDialogOpen] = useState(false);

    const [name, setName] = useState("");
    const [maxStaff, setMaxStaff] = useState("");
    const [maxClients, setMaxClients] = useState("");
    const [showInRegistration, setShowInRegistration] = useState(true);

    const [durations, setDurations] = useState([{ duration: '', price: '' }]);
    const handleDurationChange = (index, key, value) => {
        const updatedDurations = [...durations];
        updatedDurations[index][key] = value;
        setDurations(updatedDurations);
    };
    const addDuration = () => setDurations([...durations, { duration: '', price: '' }]);
    const removeDuration = (index) => setDurations(durations.filter((_, i) => i !== index));

    const [features, setFeatures] = useState([]);
    const handleFeatureChange = (index, key, value) => {
        const updatedFeatures = [...features];
        updatedFeatures[index][key] = value;
        setFeatures(updatedFeatures);
    };
    const handleDescriptionChange = (featureIndex, descriptionIndex, value) => {
        const updatedFeatures = [...features];
        updatedFeatures[featureIndex].descriptions[descriptionIndex] = value;
        setFeatures(updatedFeatures);
    };
    const addFeature = () => setFeatures([...features, { featureName: '', descriptions: [''] }]);
    const removeFeature = (index) => setFeatures(features.filter((_, i) => i !== index));
    const addDescription = (index) => {
        const updatedFeatures = [...features];
        updatedFeatures[index].descriptions.push('');
        setFeatures(updatedFeatures);
    };
    const removeDescription = (featureIndex, descriptionIndex) => {
        const updatedFeatures = [...features];
        updatedFeatures[featureIndex].descriptions.splice(descriptionIndex, 1);
        setFeatures(updatedFeatures);
    };

    const [isSubmitting, setIsSubmitting] = useState(false);

    const [errors, setErrors] = useState({});

    const plansCollectionRef = collection(db, 'plans');

    const { toast } = useToast()

    useEffect(() => {
        if (plan) {
            setName(plan.name);
            setMaxStaff(plan.maxStaff.toString())
            setMaxClients(plan.maxClients.toString())
            setShowInRegistration(plan.showInRegistration)
            setDurations(plan.durations.map(d => ({
                duration: d.duration.toString(),
                price: d.price.toString()
            })));
            setFeatures(plan.features)
        }
    }, [])

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim() || !maxStaff.trim() || !maxClients.trim()) {
            setErrors({
                nameError: !name.trim() && "Please enter plan name.",
                maxStaffError: !maxStaff.trim() && "Please enter the Max Stuff number.",
                maxClientsError: !maxClients.trim() && "Please enter the Max Clients number.",
            });
            return;
        }
        if (durations.some(d => !d.duration.trim() || !d.price.trim())) {
            setErrors({
                durationError: "Please fill out all duration fields."
            })
            return
        }
        if (features.length > 0) {
            features.forEach((feature, index) => {
                if (!feature.featureName.trim()) {
                    setErrors({
                        featuresError: "Please enter feature name."
                    })
                    return
                }
                feature.descriptions.forEach((description, descIndex) => {
                    if (!description.trim()) {
                        setErrors({
                            featuresError: "Please enter description."
                        })
                        return
                    }
                });
            });
        }
        setIsSubmitting(true)
        if (!(await checkDuplicate())) {
            if (plan) {
                await editPlan()
            } else {
                await createPlan();
            }
        }
    }

    const createPlan = async () => {
        try {
            const docRef = await addDoc(plansCollectionRef, {
                name: name,
                maxStaff: parseInt(maxStaff, 10),
                maxClients: parseInt(maxClients, 10),
                showInRegistration: showInRegistration,
                durations: durations.map(d => ({
                    duration: parseInt(d.duration, 10), // Convert duration to integer
                    price: parseFloat(d.price) // Convert price to float
                })),
                features: features,
                created_at: serverTimestamp()
            });

            // Get the ID of the created document
            const docId = docRef.id;
            // Prepare data for cache update
            const newPlanData = {
                id: docId,
                name: name,
                maxStaff: parseInt(maxStaff, 10),
                maxClients: parseInt(maxClients, 10),
                showInRegistration: showInRegistration,
                durations: durations.map(d => ({
                    duration: parseInt(d.duration, 10), // Convert duration to integer
                    price: parseFloat(d.price) // Convert price to float
                })),
                features: features,
                created_at: { seconds: Math.floor(new Date().getTime() / 1000) }
            };

            // Retrieve existing cached data
            const cachedData = localStorage.getItem('plansDataPage1');
            let cachedDataArray = [];
            if (cachedData) {
                cachedDataArray = JSON.parse(cachedData).data;
            }

            // Prepend the new category data to the existing cached data
            const updatedCachedData = {
                timestamp: Date.now(),
                data: [newPlanData, ...cachedDataArray] // Insert at the beginning
            };

            // Update the cache with the combined data
            localStorage.setItem('plansDataPage1', JSON.stringify(updatedCachedData));
            setPlans(updatedCachedData.data);
            setTotalPlans(totalPlans + 1);
            setCurrentPage(1)

            // Reset form fields and states
            resetFormFields();
            toast({ title: "Plan created successfully." })
            setDialogOpen(false)
        } catch (error) {
            console.error("Error Creating Plan : ", error);
            setErrors({ submitError: "Error creating plan" });
            toast({ title: "Error creating plan.", variant: "destructive" })
        } finally {
            setIsSubmitting(false)
        }
    }

    const editPlan = async () => {
        try {
            // Update the plan in Firestore
            const planDocRef = doc(plansCollectionRef, plan.id);
            await updateDoc(planDocRef, {
                name: name,
                maxStaff: parseInt(maxStaff, 10),
                maxClients: parseInt(maxClients, 10),
                showInRegistration: showInRegistration,
                durations: durations.map(d => ({
                    duration: parseInt(d.duration, 10), // Convert duration to integer
                    price: parseFloat(d.price) // Convert price to float
                })),
                features: features,
            });

            // Update the plan in the cache
            const cachedData = localStorage.getItem(`plansDataPage${currentPage}`);
            let cachedDataArray = [];
            if (cachedData) {
                cachedDataArray = JSON.parse(cachedData).data;
                const updatedIndex = cachedDataArray.findIndex((cachedPlan) => cachedPlan.id === plan.id);
                if (updatedIndex !== -1) {
                    cachedDataArray[updatedIndex] = {
                        id: plan.id,
                        name: name,
                        maxStaff: parseInt(maxStaff, 10),
                        maxClients: parseInt(maxClients, 10),
                        showInRegistration: showInRegistration,
                        durations: durations.map(d => ({
                            duration: parseInt(d.duration, 10), // Convert duration to integer
                            price: parseFloat(d.price) // Convert price to float
                        })),
                        features: features,
                        created_at: plan.created_at
                    };
                }
                localStorage.setItem(`plansDataPage${currentPage}`, JSON.stringify({ timestamp: Date.now(), data: cachedDataArray }));
                setPlans(cachedDataArray);
            }
            toast({ title: "plan updated successfully." })
        } catch (error) {
            console.error("Error Updating Plan : ", error);
            setErrors({ submitError: "Error Updating plan" });
            toast({ title: "Error Updating plan.", variant: "destructive" })
        } finally {
            setIsSubmitting(false)
        }
    }

    const deletePlan = async () => {
        setIsSubmitting(true);
        try {
            // // Step 1: Delete plan document from Firestore collection
            const planDocRef = doc(plansCollectionRef, plan.id);
            await deleteDoc(planDocRef);
            setTotalPlans(totalPlans - 1);

            // Step 2: Update the cache
            const cachedData = JSON.parse(localStorage.getItem(`plansDataPage${currentPage}`));
            if (cachedData && cachedData.data) {
                // Find index of the plan in cached data
                const index = cachedData.data.findIndex(item => item.id === plan.id);
                if (index !== -1) {
                    // Remove the plan from the array
                    cachedData.data.splice(index, 1);
                    // // Update the cache
                    localStorage.setItem(`plansDataPage${currentPage}`, JSON.stringify(cachedData));
                    setPlans(cachedData.data);
                }
            }
            toast({ title: "plan deleted successfully." })
        } catch (error) {
            toast({ variant: "destructive", title: "Error deleting plan." })
            console.error('Error deleting plan:', error);
        } finally {
            setIsSubmitting(false);
        }
    }

    const checkDuplicate = async () => {
        if (plan && (name.trim() === plan.name.trim())) return false;
        let isDuplicate = false;
        for (let page = 1; totalPages >= page; page++) {
            const cachedData = localStorage.getItem(`plansDataPage${page}`);
            if (!cachedData) {
                break;
            }
            const cachedPlans = JSON.parse(cachedData).data;
            const existingPlan = cachedPlans.find(plan => plan.name.trim().toLowerCase() === name.trim().toLowerCase());
            if (existingPlan) {
                setErrors({
                    DuplicateError: "Plan with the same name already exists",
                });
                isDuplicate = true;
                setIsSubmitting(false);
                break;
            }
        }

        if (!isDuplicate) {
            // Check if a plan with the same name already exists in Firestore
            // probleme here is that firebase is case sensitive, if Plan name "test" and in fireStore there is a Plan named "Test" it will not find it
            // the solution is to create a new field in the Plan collection named cat_name_normalized so that evey name is lowercased and every space is removed
            try {
                const querySnapshot = await getDocs(query(plansCollectionRef, where('name', '==', name)));
                if (!querySnapshot.empty) {
                    setErrors({
                        DuplicateError: "Plan with the same name already exists",
                    });
                    isDuplicate = true;
                    setIsSubmitting(false);
                }
            } catch (error) {
                console.error("Error Checking for Duplicates : ", error);
            }
        }
        return isDuplicate;
    }

    const resetFormFields = () => {
        setName("");
        setMaxStaff('');
        setMaxClients('');
        setShowInRegistration(true)
        setFeatures([]);
        setDurations([{ duration: '', price: '' }]);
        setErrors([]);
    };

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
                {message}
            </DialogTrigger>
            <DialogContent className="max-w-7xl max-h-screen overflow-auto">
                <DialogHeader className="mb-3">
                    <DialogTitle className="flex items-center">{plan ? "Update Plan" : "Add New Plan"} </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleFormSubmit}>
                    <div className="flex flex-col md:flex-row gap-4 md:gap-3 mb-4">
                        <div className="w-full relative">
                            <Label htmlFor="name" className="absolute -top-1.5 left-3 bg-card">Plan Name</Label>
                            <Input type="text" id="name" placeholder="Name" className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0 ${errors.nameError && "border-destructive"}`}
                                value={name} onChange={(e) => setName(e.target.value)} required />
                            {errors.nameError && <span className="text-destructive">{errors.nameError}</span>}
                        </div>
                        <div className="w-full relative">
                            <Label htmlFor="stuff" className="absolute -top-1.5 left-3 bg-card">Max Staff</Label>
                            <Input type="number" id="stuff" placeholder="Max Stuff" className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0 ${errors.maxStaffError && "border-destructive"}`}
                                value={maxStaff} onChange={(e) => setMaxStaff(e.target.value)} required min={1} />
                            {errors.maxStaffError && <span className="text-destructive">{errors.maxStaffError}</span>}
                        </div>
                        <div className="w-full relative">
                            <Label htmlFor="clients" className="absolute -top-1.5 left-3 bg-card">Max Clients</Label>
                            <Input type="number" id="clients" placeholder="Max Clients" className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0 ${errors.maxClientsError && "border-destructive"}`}
                                value={maxClients} onChange={(e) => setMaxClients(e.target.value)} required min={1} />
                            {errors.maxClientsError && <span className="text-destructive">{errors.maxClientsError}</span>}
                        </div>
                        <div className="w-full flex items-center space-x-2">
                            <Label htmlFor="show">Show in registrations</Label>
                            <Checkbox className="h-5 w-5" id="show" checked={showInRegistration} onCheckedChange={() => setShowInRegistration(!showInRegistration)} />
                        </div>
                    </div>
                    <div className="mb-4">
                        <p className="font-semibold flex items-center gap-3 mb-3">
                            Plan Durations ({durations.length})
                            <Button type="button" size="icon" variant="outline" className="h-8 w-8" onClick={() => addDuration()}><Plus /></Button> {/* button to add new duration */}
                        </p>
                        {durations.map((duration, index) => (
                            <div key={index} className={`flex flex-col drop-shadow md:flex-row gap-4 md:gap-3 mb-4 transition-all ${index !== durations.length - 1 && "pb-2 border-b-4"}`}>
                                <div className="w-full relative">
                                    <Label htmlFor={`months${index}`} className="absolute -top-1.5 left-3 bg-card">Duration {index + 1} (months)</Label>
                                    <Input type="number" id={`months${index}`} placeholder="Number of months"
                                        className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0`}
                                        value={duration.duration} required min={1}
                                        onChange={(e) => handleDurationChange(index, 'duration', e.target.value)}
                                    />
                                </div>
                                <div className="w-full relative">
                                    <Label htmlFor={`price${index}`} className="absolute -top-1.5 left-3 bg-card">Price (TND)</Label>
                                    <Input type="number" id={`price${index}`} placeholder="Price"
                                        className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0`}
                                        value={duration.price} required step="0.01" min={1}
                                        onChange={(e) => handleDurationChange(index, 'price', e.target.value)}
                                    />
                                    {index > 0 &&
                                        <Button type="button" size="icon" variant="destructive" className="absolute top-[0.1rem] right-0.5 h-12 w-12"
                                            onClick={() => removeDuration(index)}><Trash /></Button>
                                    }
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mb-4">
                        <p className="font-semibold flex items-center gap-3 mb-3">
                            Advanced Plan Features {features.length > 0 && "(" + features.length + ")"}
                            <Button type="button" size="icon" variant="outline" className="h-8 w-8" onClick={() => addFeature()}><Plus /></Button> {/* button to add new features */}
                        </p>
                        {features.map((feature, featureIndex) => (
                            <div key={featureIndex} className={`mb-4 drop-shadow transition-all ${featureIndex !== features.length - 1 && "pb-2 border-b-4"}`}>
                                <div className="w-full relative">
                                    <Label htmlFor={`featureName${featureIndex}`} className="absolute -top-1.5 left-3 bg-card">Feature Name {featureIndex + 1}</Label>
                                    <Input type="text" id={`featureName${featureIndex}`} placeholder="Feature Name"
                                        className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0`}
                                        value={feature.featureName} required
                                        onChange={(e) => handleFeatureChange(featureIndex, 'featureName', e.target.value)}
                                    />
                                    <Button type="button" size="icon" variant="destructive" className="absolute top-[0.1rem] right-0.5 h-12 w-12"
                                        onClick={() => removeFeature(featureIndex)}><Trash /></Button>
                                </div>
                                <div className="p-2">
                                    <p className="font-medium flex items-center gap-3">
                                        Descriptions  {"(" + feature.descriptions.length + ")"}
                                        <Button type="button" size="icon" variant="secondary" className="h-8 w-8" onClick={() => addDescription(featureIndex)}><Plus /></Button> {/* button to add new features */}
                                    </p>
                                    {feature.descriptions.map((description, descriptionIndex) => (
                                        <div key={descriptionIndex} className="w-full relative mt-4">
                                            <Label htmlFor={`description${featureIndex}-${descriptionIndex}`} className="absolute -top-1.5 left-3 bg-card">
                                                {feature.featureName} Desciprtion {descriptionIndex + 1}
                                            </Label>
                                            <Input type="text" id={`description${featureIndex}-${descriptionIndex}`} placeholder="Description"
                                                className={`py-6 hover:border-foreground focus:border-none focus-visible:ring-offset-0`}
                                                value={description} required
                                                onChange={(e) => handleDescriptionChange(featureIndex, descriptionIndex, e.target.value)}
                                            />
                                            {descriptionIndex > 0 &&
                                                <Button type="button" size="icon" variant="secondary" className="absolute top-[0.1rem] right-0.5 h-12 w-12"
                                                    onClick={() => removeDescription(featureIndex, descriptionIndex)}><Trash /></Button>
                                            }
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {errors.submitError && <span className="text-destructive text-center">{errors.submitError}</span>}
                    {errors.DuplicateError && <span className="text-destructive text-center">{errors.DuplicateError}</span>}

                    <DialogFooter className="flex-col sm:justify-between">
                        {plan !== null && plan !== undefined &&
                            <Button size="icon" variant="destructive" className="w-full mb-4 sm:mb-0" type="button" disabled={isSubmitting} onClick={() => deletePlan()}>
                                <Trash /> {isSubmitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            </Button>
                        }
                        <Button className="w-full mb-4 sm:mb-0" type="submit" disabled={isSubmitting} >Save {isSubmitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />} </Button>
                        <DialogClose asChild>
                            <Button type="button" variant="secondary" className="w-full">
                                Close
                            </Button>
                        </DialogClose>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog >
    );
}

export default PlanActions;