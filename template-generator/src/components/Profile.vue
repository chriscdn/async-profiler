<template>
  <div class="rounded border border-gray-300 p-2 font-mono text-xs space-y-2">
    <div class="flex items-center justify-between">
      <strong>{{ profile.name }}</strong>

      <div class="flex space-x-2">
        <input v-model="search" type="text" placeholder="Search" />

        <button class="button" @click="expandAll">Expand all</button>

        <button class="button" @click="collapseAll">Collapse all</button>
      </div>

      <div class="profile-time">
        {{ formatDuration(profile.duration) }}
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full table-fixed">
        <colgroup>
          <col class="w-[calc(50%-3rem)]" />
          <col class="w-24" />
          <col />
        </colgroup>

        <tbody>
          <tr
            v-for="node in nodes"
            :key="node.id"
            class="h-7.5 border-b border-gray-200"
            :class="{
              'bg-gray-200': selected?.id === node.id,
            }"
            @click="select(node)"
          >
            <td class="overflow-hidden">
              <div
                class="flex min-w-0 items-center gap-2"
                :style="{
                  paddingLeft: `${node.depth * 20 + 8}px`,
                }"
              >
                <button
                  v-if="hasChildren(node)"
                  class="-mt-px shrink-0 cursor-pointer text-sm"
                  @click.stop="toggle(node)"
                >
                  {{ isExpanded(node) ? "▼" : "▶" }}
                </button>

                <span
                  class="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap"
                >
                  {{ node.name }}
                </span>

                <div
                  v-if="node.highlight"
                  class="h-3 w-3 shrink-0 rounded-full bg-blue-400"
                />
              </div>
            </td>

            <td class="whitespace-nowrap pr-2 text-right opacity-75">
              {{ formatDuration(node.duration) }}
            </td>
            <td class="w-4">
              <!-- spacer -->
            </td>
            <td class="relative">
              <div
                class="absolute top-1.75 h-4 min-w-px rounded-[3px] bg-current opacity-70"
                :style="{
                  left: `${left(node)}%`,
                  width: `${width(node)}%`,
                }"
                :title="`${node.name}: ${formatDuration(node.duration)}`"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="selected" class="space-y-4 border-t border-gray-300 p-3">
      <div class="flex justify-between">
        <strong>{{ selected.name }}</strong>

        <span class="profile-time">
          {{ formatDuration(selected.duration) }}
        </span>
      </div>

      <dl class="grid grid-cols-[100px_1fr] gap-x-3 gap-y-1">
        <dt class="opacity-60">Start</dt>
        <dd>{{ formatDuration(selected.start) }}</dd>

        <dt class="opacity-60">End</dt>
        <dd>{{ formatDuration(selected.end) }}</dd>

        <dt class="opacity-60">Duration</dt>
        <dd>{{ formatDuration(selected.duration) }}</dd>
      </dl>

      <div v-if="Object.keys(selected.context).length" class="space-y-2">
        <div>
          <strong>Context</strong>
        </div>

        <pre class="overflow-auto rounded bg-gray-100 p-2">{{
          JSON.stringify(selected.context, null, 2)
        }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { round } from "@chriscdn/to-number";
import { isString, isStringWithValue } from "@chriscdn/type-guards";

type ProfileContext = {
  name: string;
  duration: number;
  start: number;
  end: number;
  children: ProfileContext[];
  context: Record<string, unknown>;
};

type ProfileNode = ProfileContext & {
  depth: number;
  id: string;
  highlight: boolean;
};

const search = ref<string>();

const props = defineProps<{
  profile: ProfileContext;
}>();

/**
 * A Set that contains the expanded items.
 */
const expanded = ref(new Set<string>(["0"]));

/**
 * The selected ProfileNode
 */
const selected = ref<ProfileNode | null>(null);

const expandAll = () => {
  allIds.value.forEach((id) => expanded.value.add(id));
};

const collapseAll = () => {
  allIds.value.forEach((id) => expanded.value.delete(id));
};

/**
 * Values are normalized such that start is zero, end & duration are the same.
 */
const range = computed(() => ({
  start: props.profile.start,
  end: props.profile.end,
  duration: props.profile.end - props.profile.start,
}));

const nodes = computed<ProfileNode[]>(() => {
  const result: ProfileNode[] = [];

  const visit = (node: ProfileContext, depth: number, id: string) => {
    result.push({
      ...node,
      depth,
      id,
      highlight: isStringWithValue(search.value)
        ? JSON.stringify(node.context)
            .toLowerCase()
            .includes(search.value.toLowerCase().trim())
        : false,
    });

    if (expanded.value.has(id)) {
      node.children.forEach((child, index) => {
        visit(child, depth + 1, `${id}.${index}`);
      });
    }
  };

  visit(props.profile, 0, "0");

  return result;
});

const allIds = computed(() => {
  const result: Array<ProfileNode["id"]> = [];

  const visit = (node: ProfileContext, id: string) => {
    result.push(id);

    node.children.forEach((child, index) => {
      visit(child, `${id}.${index}`);
    });
  };

  visit(props.profile, "0");

  return result;
});

const hasChildren = (node: ProfileNode) => node.children.length > 0;

const isExpanded = (node: ProfileNode) => expanded.value.has(node.id);

const toggle = (node: ProfileNode) => {
  const next = new Set(expanded.value);

  if (next.has(node.id)) {
    next.delete(node.id);
  } else {
    next.add(node.id);
  }

  expanded.value = next;
};

const select = (node: ProfileNode) => {
  selected.value = node;
};

/**
 * The left offset of a node, in percent.
 */
const left = (node: ProfileNode) => {
  if (!range.value.duration) {
    return 0;
  }

  return ((node.start - range.value.start) / range.value.duration) * 100;
};

/**
 * The width of a node, in percent.
 */
const width = (node: ProfileNode) => {
  return ((node.end - node.start) / range.value.duration) * 100;
};

// format a duration in ms into a human readible format
const formatDuration = (duration: number) => {
  return `${round(duration, { digits: 3 })} ms`;
};
</script>

<style scoped>
@reference '../style.css';

input[type="text"] {
  @apply rounded border border-gray-500 px-4 py-2;
}

button.button {
  @apply inline-flex items-center justify-center rounded bg-gray-500 px-2.5 py-1.5 font-medium text-white active:scale-98;
}

.profile-time {
  @apply whitespace-nowrap pr-2 opacity-75;
}

table {
  border-collapse: collapse;
}

td {
  padding: 0;
}

tr {
  @apply cursor-pointer;
}

tr:hover {
  @apply bg-gray-200;
}
</style>
