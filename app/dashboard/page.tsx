import EmptyState from '@/components/ui/empty-state';
import { deleteProjectById, duplicateProjectById, editProjectById, getAllPlaygroundForUser, toggleStarProject } from '@/features/dashboard/actions';
import AddNewButton from '@/features/dashboard/components/add-new-button'
import AddRepoButton from '@/features/dashboard/components/add-repo'
import ProjectTable from '@/features/dashboard/components/project-table';
import React from 'react'

const Page = async() => {
    const playgrounds = await getAllPlaygroundForUser();
  return (
    <div className='flex flex-col justify-start items-center min-h-screen mx-auto max-w-7xl px-4 py-10'>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 w-full animate-slide-up-fade'>
            <AddNewButton/>
            <AddRepoButton/>
        </div>

        <div className='mt-10 flex flex-col justify-center items-center w-full'>
    {
        playgrounds && playgrounds.length === 0 ? (<EmptyState title='No projects Found' description='Create a new Project to get started' imageSrc='/empty-state.svg'/>) : (
            <ProjectTable
            // @ts-expect-error types not fully aligned yet
                projects={playgrounds || []}
                onDeleteProject={deleteProjectById}
                onUpdateProject={editProjectById}
                onDuplicateProject={duplicateProjectById}
                onToggleStarProject={toggleStarProject}
            />
        )
    }
        </div>
    </div>
  )
}

export default Page