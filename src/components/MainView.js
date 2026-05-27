import { StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MainView = ({ children, mainStyle, transparent = false, bottomSafe = true, theme = 'light' }) => {
  const insets = useSafeAreaInsets();

  const paddingTop = transparent ? 0 : insets.top ?? 0;
  const paddingBottom = bottomSafe ? insets.bottom ?? 0 : 0;
  const paddingLeft = bottomSafe ? insets.left ?? 0 : 0;
  const paddingRight = bottomSafe ? insets.right ?? 0 : 0;

  const isDark = theme === 'dark';
  const backgroundColor = transparent
    ? 'transparent'
    : isDark
      ? '#000'
      : '#fff';

  const statusBarStyle = isDark ? 'light-content' : 'dark-content';

  return (
    <View
      style={[
        styles.container,
        { backgroundColor, paddingTop, paddingBottom, paddingLeft, paddingRight },
        mainStyle,
      ]}
    >
      <StatusBar
        translucent={transparent}
        backgroundColor={transparent ? 'transparent' : backgroundColor}
        barStyle={statusBarStyle}
      />
      {children}
    </View>
  );
};

export default MainView;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});