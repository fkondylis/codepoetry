/*******************************************************************************
*                           TEMPLATE MAIN DO-FILE                            *
********************************************************************************
*                                                                              *
*   PURPOSE:     Reproduce all data work, map inputs and outputs,              *
*                facilitate collaboration                                      *
*                                                                              *
*   OUTLINE:     PART 1:  Set standard settings and install packages           *
*                PART 2:  Prepare folder paths and define programs             *
*                PART 3:  Run do-files                                         *
*                                                                              *
********************************************************************************
    PART 1:  Install user-written packages and harmonize settings
********************************************************************************/

    local user_commands //Add required user-written commands
    foreach command of local user_commands {
        cap which `command'
        if _rc == 111 ssc install `command'
    }

	clear all
    set more off
    version 17.0

/*******************************************************************************
    PART 2:  Prepare folder paths and define programs
*******************************************************************************/

    * Research Assistant folder paths
    if "`c(username)'" == "ResearchAssistant" {
        global root      "C:/Users/RA/Documents/GitHub/coding-agent-exercise"
    }

    * Set folder globals to specific folders
    global code          "${root}/code"


/*******************************************************************************
    PART 3: Run do-files
*******************************************************************************/
  
  * Run all do-files in the code folder section by section
  do "${code}/....do"
  do "${code}/....do"


***************************************************************** End of do-file