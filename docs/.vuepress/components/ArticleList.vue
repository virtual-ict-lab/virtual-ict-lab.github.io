<script setup>
import { IconCalendar, IconClock, IconTags, IconUser } from '@tabler/icons-vue'
import { RouteLink } from 'vuepress/client'

defineProps({
  /** Article items */
  items: {
    type: Array,
    required: true,
  },
  /** Whether is timeline or not */
  isTimeline: Boolean,
})
</script>

<template>
  <div class="article-wrapper">
    <div v-if="!items.length">記事はまだありません。</div>

    <article
      v-for="{ info, path } in items"
      :key="path"
      class="article"
      @click="$router.push(path)"
    >
      <header class="title">
        <!-- A real link, so that crawlers and keyboards can reach the article -->
        <RouteLink class="title-link" :to="path" @click.stop>
          {{
            (isTimeline ? `${new Date(info.date).toLocaleDateString('ja-JP')}: ` : '') +
            info.title
          }}
        </RouteLink>
      </header>

      <hr />

      <div class="article-info">
        <span v-if="info.author" class="article-info-item author" title="執筆者">
          <IconUser :size="18" :stroke="1.75" aria-hidden="true" />
          <span class="article-info-value">
            <span class="article-info-label">執筆者: </span>{{ info.author }}
          </span>
        </span>

        <span
          v-if="info.date && !isTimeline"
          class="article-info-item date"
          title="公開日"
        >
          <IconCalendar :size="18" :stroke="1.75" aria-hidden="true" />
          <span class="article-info-value">
            <span class="article-info-label">公開日: </span>
            {{ new Date(info.date).toLocaleDateString('ja-JP') }}
          </span>
        </span>

        <span v-if="info.tag?.length" class="article-info-item tag" title="タグ">
          <IconTags :size="18" :stroke="1.75" aria-hidden="true" />
          <span class="article-info-value">
            <span class="article-info-label">タグ: </span>{{ info.tag.join(', ') }}
          </span>
        </span>

        <span v-if="info.readingTime" class="article-info-item reading-time" title="読了目安">
          <IconClock :size="18" :stroke="1.75" aria-hidden="true" />
          <span class="article-info-value">
            <span class="article-info-label">読了目安: </span>
            {{ Math.max(1, Math.ceil(info.readingTime.minutes)) }}分
          </span>
        </span>
      </div>

      <div v-if="info.excerpt" class="excerpt" v-html="info.excerpt" />
    </article>
  </div>
</template>

<style lang="scss">
@use '@vuepress/theme-default/styles/mixins';

.article-wrapper {
  @include mixins.content-wrapper;
  padding-top: calc(var(--navbar-height) + 1rem) !important;
  text-align: center;
}

.article {
  position: relative;

  box-sizing: border-box;
  width: 100%;
  margin: 0 auto 1.25rem;
  padding: 1rem 1.25rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 0.4rem;

  color: var(--vp-c-text);

  text-align: start;

  @media (max-width: 419px) {
    border-radius: 0;
  }

  &:hover {
    cursor: pointer;
  }

  .title {
    position: relative;
    display: inline-block;
    font-size: 1.28rem;
    line-height: 2rem;

    &::after {
      content: '';

      position: absolute;
      inset-inline-start: 0;
      bottom: 0;

      width: 100%;
      height: 2px;

      background: var(--vp-c-accent-bg);

      visibility: hidden;

      transition: transform var(--vp-t-transform);

      transform: scaleX(0);
    }

    &:hover::after {
      visibility: visible;
    }

    .title-link {
      color: inherit;
      font-weight: inherit;
      text-decoration: none;
    }
  }

  .article-info {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    line-height: 1.6;

    .article-info-item {
      display: grid;
      grid-template-columns: 18px minmax(0, 1fr);
      gap: 0.5rem;
      align-items: start;
    }

    svg {
      margin-top: 0.25em;
    }

    .article-info-value {
      overflow-wrap: anywhere;
    }

    .article-info-label {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  }

  .excerpt {
    h1 {
      display: none;
    }

    h2 {
      font-size: 1.2em;
    }

    h3 {
      font-size: 1.15em;
    }
  }
}
</style>
