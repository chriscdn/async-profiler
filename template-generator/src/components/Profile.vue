<template>
  <div class="profile-viewer">
    <div class="profile-header">
      <div>
        <strong>{{ profile.name }}</strong>
      </div>

      <div class="profile-duration">
        {{ formatDuration(profile.duration) }}
      </div>
    </div>

    <div class="profile-body">
      <div class="profile-tree">
        <div
          v-for="node in nodes"
          :key="node.id"
          class="profile-row"
          :class="{ selected: selected?.id === node.id }"
          @click="select(node)"
        >
          <div
            class="profile-name"
            :style="{ paddingLeft: `${node.depth * 20 + 8}px` }"
          >
            <button
              v-if="hasChildren(node)"
              class="expand-button"
              @click.stop="toggle(node)"
            >
              {{ isExpanded(node) ? "▼" : "▶" }}
            </button>

            <span v-else class="expand-placeholder" />

            <span class="name">
              {{ node.name }}
            </span>
          </div>

          <div class="profile-time">
            {{ formatDuration(node.duration) }}
          </div>
        </div>
      </div>

      <div class="profile-timeline">
        <div
          v-for="node in nodes"
          :key="node.id"
          class="timeline-row"
          :class="{ selected: selected?.id === node.id }"
        >
          <div
            class="timeline-bar"
            :style="{
              left: `${left(node)}%`,
              width: `${width(node)}%`,
            }"
            :title="`${node.name}: ${formatDuration(node.duration)}`"
          />
        </div>
      </div>
    </div>

    <div v-if="selected" class="profile-details">
      <div class="details-header">
        <strong>{{ selected.name }}</strong>
        <span>{{ formatDuration(selected.duration) }}</span>
      </div>

      <dl>
        <dt>Start</dt>
        <dd>{{ formatDuration(selected.start) }}</dd>

        <dt>End</dt>
        <dd>{{ formatDuration(selected.end) }}</dd>

        <dt>Duration</dt>
        <dd>{{ formatDuration(selected.duration) }}</dd>

        <!-- <dt>Exclusive</dt>
        <dd>{{ formatMS3(exclusiveDuration(selected)) }}</dd> -->
      </dl>

      <div v-if="Object.keys(selected.context).length">
        <strong>Context</strong>

        <pre>{{ JSON.stringify(selected.context, null, 2) }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";

import { round } from "@chriscdn/to-number";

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
};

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

const select = (node: ProfileNode) => (selected.value = node);

/**
 * The left offset of a node, in percent.
 *
 * @param node
 */
const left = (node: ProfileNode) => {
  if (!range.value.duration) {
    return 0;
  }

  return ((node.start - range.value.start) / range.value.duration) * 100;
};

/**
 * The width of an node, in percent.
 *
 * @param node
 */
const width = (node: ProfileNode) => {
  // if (!range.value.duration) {
  //   return 100;
  // }

  return ((node.end - node.start) / range.value.duration) * 100;
};

// format a duration in ms into a human readible format
const formatDuration = (duration: number) => {
  return `${round(duration, { digits: 3 })} ms`;
};

// const exclusiveDuration = (node: ProfileNode) => {
//   if (!node.children.length) {
//     return node.duration;
//   }

//   const children = [...node.children].sort((a, b) => a.start - b.start);

//   let coveredUntil = node.start;
//   let childDuration = 0;

//   for (const child of children) {
//     const start = Math.max(child.start, coveredUntil);
//     const end = Math.max(start, child.end);

//     childDuration += end - start;
//     coveredUntil = Math.max(coveredUntil, end);
//   }

//   return Math.max(0, node.duration - childDuration);
// };
</script>

<style scoped>
.profile-viewer {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13px;
}

.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border-bottom: 1px solid #ddd;
}

.profile-duration {
  opacity: 0.7;
}

.profile-body {
  display: grid;
  grid-template-columns: minmax(300px, 40%) 1fr;
  overflow-x: auto;
}

.profile-tree,
.profile-timeline {
  min-width: 0;
}

.profile-tree {
  border-right: 1px solid #ddd;
}

.profile-row,
.timeline-row {
  height: 30px;
  box-sizing: border-box;
  border-bottom: 1px solid #eee;
}

.profile-row {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.profile-row:hover,
.profile-row.selected {
  background: rgba(127, 127, 127, 0.08);
}

.profile-name {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.expand-button {
  width: 20px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  font-size: 9px;
}

.expand-placeholder {
  display: inline-block;
  width: 20px;
}

.profile-time {
  padding-right: 8px;
  opacity: 0.65;
  white-space: nowrap;
}

.profile-timeline {
  position: relative;
}

.timeline-row {
  position: relative;
}

.timeline-bar {
  position: absolute;
  top: 7px;
  height: 16px;
  min-width: 1px;
  border-radius: 3px;
  background: currentColor;
  opacity: 0.7;
}

.profile-details {
  padding: 12px;
  border-top: 1px solid #ddd;
}

.details-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

dl {
  display: grid;
  grid-template-columns: 100px 1fr;
  gap: 4px 12px;
  margin: 0 0 12px;
}

dt {
  opacity: 0.6;
}

dd {
  margin: 0;
}

pre {
  margin: 8px 0 0;
  padding: 8px;
  overflow: auto;
  border-radius: 4px;
  background: rgba(127, 127, 127, 0.08);
}
</style>
