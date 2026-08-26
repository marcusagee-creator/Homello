import { View } from "react-native";
import PreQualRadioRow from "../components/PreQualRadioRow";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";

const AgentScreen = () => {
  const workingWithAgent = usePreQualificationStore((s) => s.workingWithAgent);
  const setWorkingWithAgent = usePreQualificationStore(
    (s) => s.setWorkingWithAgent,
  );

  return (
    <View className="gap-3">
      <PreQualRadioRow
        label="Yes"
        selected={workingWithAgent === true}
        onPress={() => setWorkingWithAgent(true)}
      />
      <PreQualRadioRow
        label="No"
        selected={workingWithAgent === false}
        onPress={() => setWorkingWithAgent(false)}
      />
    </View>
  );
};

export default AgentScreen;
