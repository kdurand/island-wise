import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/home/HomeScreen';
import LearnScreen from '../screens/learn/LearnScreen';
import PrepareScreen from '../screens/prepare/PrepareScreen';
import InformationScreen from '../screens/information/InformationScreen';
import ProgressScreen from '../screens/progress/ProgressScreen';
import QuizScreen from '../screens/learn/QuizScreen';

import HazardModulesScreen from '../screens/learn/HazardModuleScreen';
import ModuleDetailsScreen from '../screens/learn/ModuleDetailsScreen';
import QuizResultsScreen from '../screens/learn/QuizResultsScreen';
import MissionDetailsScreen from '../screens/prepare/MissionDetailsScreen';

import { COLORS } from '../constants/theme';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Home: ['home-outline', 'home'],
  Learn: ['book-outline', 'book'],
  Prepare: ['clipboard-outline', 'clipboard'],
  Information: [
    'information-circle-outline',
    'information-circle',
  ],
  Progress: ['trophy-outline', 'trophy'],
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: COLORS.surface,
        },
        headerTintColor: COLORS.text,
        headerTitleStyle: {
          fontWeight: '600',
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          paddingTop: 6,
          paddingBottom: 6,
          height: 68,
        },
        tabBarLabelStyle: {
          fontSize: 11,
        },
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons
            name={TAB_ICONS[route.name][focused ? 1 : 0]}
            size={size}
            color={color}
          />
        ),
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'IslandWise', tabBarLabel: 'Home' }}
      />

      <Tab.Screen
        name="Learn"
        component={LearnScreen}
      />

      <Tab.Screen
        name="Prepare"
        component={PrepareScreen}
      />

      <Tab.Screen
        name="Information"
        component={InformationScreen}
      />

      <Tab.Screen
        name="Progress"
        component={ProgressScreen}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: COLORS.surface,
          },
          headerTintColor: COLORS.text,
          headerTitleStyle: {
            fontWeight: '600',
          },
        }}
      >
        <Stack.Screen
          name="Main"
          component={MainTabs}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="HazardModules"
          component={HazardModulesScreen}
          options={({ route }) => ({
            title: route.params.hazardName,
          })}
        />

        <Stack.Screen
          name="ModuleDetails"
          component={ModuleDetailsScreen}
          options={({ route }) => ({
            title: route.params.moduleTitle,
          })}
        />

        <Stack.Screen
          name="Quiz"
          component={QuizScreen}
          options={{title: 'Knowledge Quiz'}}
        />

        <Stack.Screen
          name='QuizResults'
          component={QuizResultsScreen}
          options={{title: 'Quiz Results'}}
        />

        <Stack.Screen
          name="MissionDetails"
          component={MissionDetailsScreen}
          options={({ route }) => ({
            title: route.params.missionTitle,
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}