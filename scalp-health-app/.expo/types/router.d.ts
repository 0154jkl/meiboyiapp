/* eslint-disable */
import * as Router from 'expo-router';

export * from 'expo-router';

declare module 'expo-router' {
  export namespace ExpoRouter {
    export interface __routes<T extends string = string> extends Record<string, unknown> {
      StaticRoutes: `/` | `/(tabs)` | `/(tabs)/` | `/(tabs)/care` | `/(tabs)/detect` | `/(tabs)/profile` | `/(tabs)/reports` | `/_sitemap` | `/care` | `/detect` | `/profile` | `/reports`;
      DynamicRoutes: never;
      DynamicRouteTemplate: never;
    }
  }
}
