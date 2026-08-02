version 17.0
clear all
set more off

* Define project root and code directory
local user_root "C:/Users/wb290972/Dropbox/GitHub/coding-agents-hub/basic-main-dofile"
global root "`user_root'"
global code "${root}/code"
* Define data directory (update if your project uses a different data location)
global data "${root}/data"

capture log close
log using "${code}/run_all.log", replace text

di "Running all Stata do-files from ${code}"

local scripts ///
    figure1.do ///
    figure2.do ///
    figures3and4.do ///
    figures5and6.do ///
    figure7a.do ///
    figure7b.do ///
    figure7c.do ///
    figure7d.do ///
    figure7e.do ///
    figure7_combine.do ///
    figure8a.do ///
    figure8b.do ///
    figure8c.do ///
    figure8d.do ///
    figure8e.do ///
    figure8_combine.do ///
    table3.do ///
    table4.do ///
    table5.do ///
    table6.do ///
    table7.do ///
    table8.do ///
    table9.do ///
    table10.do ///
    table11.do ///
    table12.do ///
    tableA2.do ///
    tableA3.do ///
    tableA4.do ///
    tableA5.do ///
    tableA6.do ///
    tableA7.do ///
    tableA8.do

foreach script of local scripts {
    di as input "Running `script'..."
    cd "${code}"
    do "${code}/`script'"
}

log close

di as result "Finished running all scripts."
