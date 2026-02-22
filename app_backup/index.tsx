import { useRouter } from "expo-router";
import { useEffect } from "react";
import { useChartStore } from "../src/store/chart-store";
import { View } from "react-native";

export default function Index() {
    const router = useRouter();
    const currentChart = useChartStore(state => state.currentChart);

    useEffect(() => {
        // Delay slightly to ensure router is ready
        if (currentChart) {
            router.replace("/(tabs)/chart");
        } else {
            router.replace("/onboarding");
        }
    }, [currentChart, router]);

    return <View style={{ flex: 1, backgroundColor: '#F8F6F1' }} />;
}
