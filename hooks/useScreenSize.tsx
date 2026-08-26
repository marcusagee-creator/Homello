import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

const useScreenSize = () => {
  return { hp, wp };
};

export default useScreenSize;
