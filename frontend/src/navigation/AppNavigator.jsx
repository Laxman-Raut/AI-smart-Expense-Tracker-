import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';
import SplashScreen from '../screens/auth/SplashScreen';

const AppNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const [isSplashActive, setIsSplashActive] = useState(true);

  if (isLoading || isSplashActive) {
    return <SplashScreen onFinish={() => setIsSplashActive(false)} />;
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
};

export default AppNavigator;
