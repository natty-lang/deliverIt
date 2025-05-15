import gulp from 'gulp';
import replace from 'gulp-replace';

function updateScriptSource() {
	return gulp
		.src('./frontend/index.html')
		.pipe(replace('index.tsx', 'index.jsx'))
		.pipe(gulp.dest('../dist/frontend'));
}
updateScriptSource();
export default updateScriptSource;
