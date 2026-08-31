<template>
  <div class="m-4">
    <Profile :profile="data" />
  </div>
</template>

<script setup lang="ts">
import Profile from "./components/Profile.vue";

// @ts-ignore
const data = window.__INITIAL_DATA__;

// const data = {
//   name: "root",
//   duration: 1504.019209,
//   start: 0,
//   end: 1504.019209,
//   children: [
//     {
//       name: "slowFunction",
//       duration: 501.27133299999997,
//       start: 0.10420900000001154,
//       end: 501.375542,
//       context: {
//         args: ["hello1"],
//         meta: { description: "A function that takes a little extra time." },
//       },
//       children: [
//         {
//           name: "pause",
//           duration: 501.20224999999994,
//           start: 0.12237500000000523,
//           end: 501.32462499999997,
//           context: {
//             args: [500],
//             meta: { description: "pause execution using setTimeout" },
//           },
//           children: [],
//         },
//       ],
//     },
//     {
//       name: "slowFunction",
//       duration: 501.31150000000014,
//       start: 501.3969589999999,
//       end: 1002.7084590000001,
//       context: {
//         args: ["hello2"],
//         meta: { description: "A function that takes a little extra time." },
//       },
//       children: [
//         {
//           name: "pause",
//           duration: 501.2454170000001,
//           start: 501.43504199999995,
//           end: 1002.680459,
//           context: {
//             args: [500],
//             meta: { description: "pause execution using setTimeout" },
//           },
//           children: [],
//         },
//       ],
//     },
//     {
//       name: "slowFunction",
//       duration: 501.2542910000001,
//       start: 1002.731459,
//       end: 1503.98575,
//       context: {
//         args: ["hello-concurrent1"],
//         meta: { description: "A function that takes a little extra time." },
//       },
//       children: [
//         {
//           name: "pause",
//           duration: 501.2035830000001,
//           start: 1002.759334,
//           end: 1503.962917,
//           context: {
//             args: [500],
//             meta: { description: "pause execution using setTimeout" },
//           },
//           children: [],
//         },
//       ],
//     },
//     {
//       name: "slowFunction",
//       duration: 501.21008300000005,
//       start: 1002.797709,
//       end: 1504.007792,
//       context: {
//         args: ["hello-concurrent2"],
//         meta: { description: "A function that takes a little extra time." },
//       },
//       children: [
//         {
//           name: "pause",
//           duration: 501.199833,
//           start: 1002.804209,
//           end: 1504.004042,
//           context: {
//             args: [500],
//             meta: { description: "pause execution using setTimeout" },
//           },
//           children: [],
//         },
//       ],
//     },
//   ],
//   context: {},
// };
</script>
