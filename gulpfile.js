const gulp = require('gulp');
const browserSync = require('browser-sync').create();
const sass = require('gulp-sass')(require('sass'));
const autoprefixer = require('autoprefixer');
const postcss = require('gulp-postcss');
const concat = require('gulp-concat');
const cleanCSS = require('gulp-clean-css');
const uglify = require('gulp-uglify');
const imagemin = require('gulp-imagemin');
const inject = require('gulp-inject');

/*
const serve = gulp.series(styles, server);
exports.serve = serve;

*/

const paths = {
  html: {
    src: '*.html',
    dest: 'dist/'
  },
  styles: {
    src: 'css/**/*.scss',
    dest: 'dist/css/'
  },
  scripts: {
    src: 'js/**/*.js',
    dest: 'dist/js/'
  },
  images: {
    src: 'img/**/*.png',
    dest: 'dist/img/'
  }
};


function styles(){
    return gulp.src(paths.styles.src)
    .pipe(sass().on('error', sass.logError))
    .pipe(postcss([autoprefixer({
        overrideBrowserslist: ['last 2 versions', '>1%', 'ie >= 10'],
        cascade: false
    })]))
    .pipe(concat('style.css'))
    .pipe(cleanCSS()) 
    .pipe(gulp.dest(paths.styles.dest))
    .pipe(browserSync.stream())
    //ventaja vs gulp connect, inyectalos cambios de css sin recargar la pagina
}

function scripts(){
  return gulp.src(paths.scripts.src, { sourcemaps: true })
    .pipe(concat('script.js'))
    .pipe(uglify())
    .pipe(gulp.dest(paths.scripts.dest, { sourcemaps: '.' }))
    .pipe(browserSync.stream())
}

function server(done){
    browserSync.init({
        server: {
            baseDir:'./dist'
        },
        port: 7777,
        open: false,
        notify: false,
        ui: false
    });
    console.log('BrowserSync server init on http://localhost:7777');
    done();
}

function images(){
  return gulp.src(paths.images.src, { encoding: false })
    .pipe(imagemin({ verbose: true }))
    .pipe(gulp.dest(paths.images.dest))
}

function copyImages(){
    return gulp.src(paths.images.src)
    .pipe(gulp.dest(paths.images.dest))
}


function injectFiles(){
  const target = gulp.src(paths.html.src);
  const sources = gulp.src([
    paths.styles.dest + '**/*.css',
    paths.scripts.dest + '**/*.js'
  ], {read: false});

  return target
    .pipe(inject(sources, {
      relative: false,
      transform: function (filePath, file, i, length) {
        const relativePath = filePath.replace('/dist/', './');
        
        if (filePath.slice(-4) === '.css') {
          return '<link rel="stylesheet" href="' + relativePath + '">';
        }
        if (filePath.slice(-3) === '.js') {
          return '<script src="' + relativePath + '"></script>';
        }
      }
    }))
    .pipe(gulp.dest(paths.html.dest))
}

function build(done) {
  return gulp.series(
    gulp.parallel(styles, scripts, images),
    injectFiles
  )(done);
}

function watchFiles(done) {
  gulp.watch(paths.styles.src, gulp.series(styles, injectFiles));
  gulp.watch(paths.scripts.src, gulp.series(scripts, injectFiles));
  gulp.watch(paths.html.src, injectFiles);
  gulp.watch(paths.images.src, images);
  done();
}

const serve = gulp.series(build, server, watchFiles);

exports.server = server;
exports.styles  = styles;
exports.scripts = scripts;
exports.images = images;
exports.copyImages = copyImages;
exports.inject = injectFiles;
exports.build = build;
exports.watch = watchFiles;
exports.serve = serve;