import { Redirect } from "expo-router";
import { useChartStore } from "../src/store/chart-store";

export default function Index() {
    const currentChart = useChartStore(state => state.currentChart);

    if (currentChart) {
        return <Redirect href="/(tabs)/chart" />;
    }

    return <Redirect href="/onboarding" />;
}
