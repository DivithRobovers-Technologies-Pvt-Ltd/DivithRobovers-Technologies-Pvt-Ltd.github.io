(() => {
  'use strict';

  const OWNER = 'reddyprasade';
  const REPO = 'DivithRobovers-Technologies-Pvt-Ltd.github.io';
  const BRANCH = 'main';
  const API_ROOT = `https://api.github.com/repos/${OWNER}/${REPO}/contents`;
  const REF = `?ref=${encodeURIComponent(BRANCH)}&ts=${Date.now()}`;

  const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg']);
  const VIDEO_EXTENSIONS = new Set(['mp4', 'webm', 'ogg', 'mov']);

  function getExtension(name) {
    return name.split('.').pop().toLowerCase();
  }

  function naturalCompare(a, b) {
    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  }

  async function listFolder(path) {
    const response = await fetch(`${API_ROOT}/${encodeURI(path)}${REF}`, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error(`Unable to load ${path}: ${response.status}`);
    }

    const entries = await response.json();
    if (!Array.isArray(entries)) return [];
    return entries.filter(entry => entry.type === 'file').sort(naturalCompare);
  }

  function downloadUrl(entry) {
    if (entry.download_url) return entry.download_url;
    return `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${encodeURI(entry.path)}`;
  }

  async function loadImages() {
    const container = document.getElementById('image-gallery');
    const count = document.getElementById('image-count');

    try {
      const files = await listFolder('asserts/Images/Training Images');
      const images = files.filter(file => IMAGE_EXTENSIONS.has(getExtension(file.name)));

      container.replaceChildren();
      count.textContent = `${images.length} image${images.length === 1 ? '' : 's'} available`;

      if (!images.length) {
        count.textContent = 'No training images found.';
        return;
      }

      for (const file of images) {
        const figure = document.createElement('figure');
        figure.className = 'group overflow-hidden rounded-xl bg-white shadow-lg';

        const link = document.createElement('a');
        link.href = downloadUrl(file);
        link.target = '_blank';
        link.rel = 'noopener';

        const image = document.createElement('img');
        image.src = downloadUrl(file);
        image.alt = file.name.replace(/[_-]/g, ' ').replace(/\.[^.]+$/, '');
        image.loading = 'lazy';
        image.decoding = 'async';
        image.className = 'h-64 w-full object-cover transition-transform duration-300 group-hover:scale-105';

        link.appendChild(image);
        figure.appendChild(link);
        container.appendChild(figure);
      }
    } catch (error) {
      console.error(error);
      count.textContent = 'Images could not be loaded.';
    }
  }

  async function loadVideos() {
    const container = document.getElementById('video-gallery');
    const count = document.getElementById('video-count');

    try {
      const files = await listFolder('asserts/Images/Videos');
      const videos = files.filter(file => VIDEO_EXTENSIONS.has(getExtension(file.name)));

      container.replaceChildren();
      count.textContent = `${videos.length} video${videos.length === 1 ? '' : 's'} available`;

      if (!videos.length) {
        count.textContent = 'No videos found.';
        return;
      }

      for (const file of videos) {
        const card = document.createElement('article');
        card.className = 'overflow-hidden rounded-xl bg-black shadow-xl';

        const video = document.createElement('video');
        video.controls = true;
        video.preload = 'metadata';
        video.playsInline = true;
        video.className = 'h-64 md:h-72 w-full object-contain';

        const source = document.createElement('source');
        source.src = downloadUrl(file);
        source.type = getExtension(file.name) === 'mp4' ? 'video/mp4'
          : getExtension(file.name) === 'webm' ? 'video/webm'
          : getExtension(file.name) === 'ogg' ? 'video/ogg'
          : 'video/mp4';

        video.appendChild(source);
        card.appendChild(video);
        container.appendChild(card);

        video.addEventListener('play', () => {
          container.querySelectorAll('video').forEach(otherVideo => {
            if (otherVideo !== video) otherVideo.pause();
          });
        });
      }
    } catch (error) {
      console.error(error);
      count.textContent = 'Videos could not be loaded.';
    }
  }

  async function refreshMedia() {
    await Promise.all([loadImages(), loadVideos()]);
  }

  refreshMedia();
  window.setInterval(refreshMedia, 60000);
})();
